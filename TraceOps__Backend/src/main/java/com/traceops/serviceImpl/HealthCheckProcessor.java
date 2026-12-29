
package com.traceops.serviceImpl;

import java.time.LocalDateTime;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

import org.springframework.http.HttpStatusCode;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.traceops.entity.MonitoredService;
import com.traceops.entity.ServiceHealthHistory;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.IncidentService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class HealthCheckProcessor {

    private final ServiceRepository serviceRepository;
    private final ServiceHealthHistoryRepository historyRepository;
    private final IncidentService incidentService;
    private final EmailNotificationService emailNotificationService;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public HealthCheckProcessor(
            ServiceRepository serviceRepository,
            ServiceHealthHistoryRepository historyRepository,
            IncidentService incidentService,
            EmailNotificationService emailNotificationService,
            ObjectMapper objectMapper) {

        this.serviceRepository = serviceRepository;
        this.historyRepository = historyRepository;
        this.incidentService = incidentService;
        this.emailNotificationService = emailNotificationService;
        this.objectMapper = objectMapper;

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(3000);
        factory.setReadTimeout(3000);

        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    @Transactional
    public void checkService(Long serviceId) {

        Optional<MonitoredService> optionalService =
                serviceRepository.findByIdForUpdate(serviceId);

        if (optionalService.isEmpty()) {
            log.info("Service {} was deleted before health check", serviceId);
            return;
        }

        MonitoredService service = optionalService.get();

        // Capture previous status
        String previousStatus = service.getStatus();

        log.info("Previous status for {}: {}",
                service.getName(), previousStatus);

        String baseUrl = service.getUrl().replaceAll("/+$", "");
        String endpoint = service.getHealthEndpoint();

        if (!endpoint.startsWith("/")) {
            endpoint = "/" + endpoint;
        }

        String healthUrl = baseUrl + endpoint;

        long startTime = System.nanoTime();

        ServiceHealthHistory history = new ServiceHealthHistory();
        history.setMonitoredService(service);

        try {

            String responseBody = restClient.get()
                    .uri(healthUrl)
                    .exchange((request, response) -> {

                        HttpStatusCode statusCode = response.getStatusCode();

                        if (!statusCode.is2xxSuccessful()) {
                            throw new IllegalStateException(
                                    "HTTP Error: " + statusCode.value());
                        }

                        return new String(
                                response.getBody().readAllBytes(),
                                StandardCharsets.UTF_8);
                    });

            long responseTime =
                    (System.nanoTime() - startTime) / 1_000_000;

            JsonNode healthJson = objectMapper.readTree(responseBody);

            String healthStatus = healthJson.path("status").asText("");

            if ("UP".equalsIgnoreCase(healthStatus)) {

                service.setStatus("UP");
                service.setResponseTimeMs(responseTime);

                history.setStatus("UP");
                history.setResponseTimeMs(responseTime);

                incidentService.resolveIncident(service);

                // Recovery notification
                if ("DOWN".equalsIgnoreCase(previousStatus)) {

                    log.info("Recovery condition matched for {}",
                            service.getName());

                    emailNotificationService.sendRecoveryAlert(
                            service.getName(),
                            healthUrl
                    );

                    log.info("Recovery email triggered for {}",
                            service.getName());

                } else {

                    log.info("No recovery email needed for {}. Previous status: {}",
                            service.getName(), previousStatus);
                }

                log.info("Service {} is UP", service.getName());

            } else {

                String errorMessage = healthStatus.isBlank()
                        ? "Health status missing or invalid"
                        : "Health status: " + healthStatus;

                service.setStatus("DOWN");
                service.setResponseTimeMs(responseTime);

                history.setStatus("DOWN");
                history.setResponseTimeMs(responseTime);
                history.setErrorMessage(errorMessage);

                incidentService.createIncident(service, errorMessage);

                // DOWN notification
                if (!"DOWN".equalsIgnoreCase(previousStatus)) {

                    emailNotificationService.sendDownAlert(
                            service.getName(),
                            healthUrl,
                            errorMessage
                    );

                    log.info("DOWN alert email triggered for {}",
                            service.getName());
                }

                log.warn("Service {} is DOWN: {}",
                        service.getName(), errorMessage);
            }

        } catch (Exception ex) {

            String errorMessage = ex.getMessage() == null
                    ? "Unknown health check error"
                    : ex.getMessage();

            service.setStatus("DOWN");
            service.setResponseTimeMs(null);

            history.setStatus("DOWN");
            history.setResponseTimeMs(null);
            history.setErrorMessage(errorMessage);

            incidentService.createIncident(service, errorMessage);

            if (!"DOWN".equalsIgnoreCase(previousStatus)) {

                emailNotificationService.sendDownAlert(
                        service.getName(),
                        healthUrl,
                        errorMessage
                );

                log.info("DOWN alert email triggered for {}",
                        service.getName());
            }

            log.warn("Service {} is DOWN: {}",
                    service.getName(), errorMessage);
        }

        LocalDateTime checkedAt = LocalDateTime.now();

        service.setLastCheckedAt(checkedAt);
        history.setCheckedAt(checkedAt);

        serviceRepository.save(service);
        historyRepository.save(history);
    }
}
