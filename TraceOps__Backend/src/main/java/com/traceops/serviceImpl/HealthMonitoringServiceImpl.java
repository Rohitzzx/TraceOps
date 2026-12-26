package com.traceops.serviceImpl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.traceops.entity.MonitoredService;
import com.traceops.entity.ServiceHealthHistory;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.HealthMonitoringService;
import com.traceops.service.IncidentService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class HealthMonitoringServiceImpl implements HealthMonitoringService {

    private final ServiceRepository serviceRepository;
    private final ServiceHealthHistoryRepository historyRepository;
    private final IncidentService incidentService;
    private final RestClient restClient;

    public HealthMonitoringServiceImpl(
            ServiceRepository serviceRepository,
            ServiceHealthHistoryRepository historyRepository,
            IncidentService incidentService) {

        this.serviceRepository = serviceRepository;
        this.historyRepository = historyRepository;
        this.incidentService = incidentService;

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(3000);
        factory.setReadTimeout(3000);

        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    @Override
    @Scheduled(fixedRate = 10000)
    public void monitorServices() {

        log.info("Starting automatic health monitoring");

        List<MonitoredService> services = serviceRepository.findAll();

        for (MonitoredService service : services) {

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

                HttpStatusCode statusCode = restClient.get()
                        .uri(healthUrl)
                        .exchange((request, response) -> response.getStatusCode());

                long responseTime =
                        (System.nanoTime() - startTime) / 1_000_000;

                if (statusCode.is2xxSuccessful()) {

                    service.setStatus("UP");
                    service.setResponseTimeMs(responseTime);

                    history.setStatus("UP");
                    history.setResponseTimeMs(responseTime);

                    incidentService.resolveIncident(service);

                    log.info("Service {} is UP", service.getName());

                } else {

                    service.setStatus("DOWN");
                    service.setResponseTimeMs(responseTime);

                    history.setStatus("DOWN");
                    history.setResponseTimeMs(responseTime);
                    history.setErrorMessage("HTTP Error: " + statusCode.value());

                    incidentService.createIncident(
                            service, "HTTP Error: " + statusCode.value());

                    log.warn("Service {} is DOWN. HTTP Status: {}",
                            service.getName(), statusCode.value());
                }

                } catch (RestClientException ex) {

                    service.setStatus("DOWN");
                    service.setResponseTimeMs(null);

                    history.setStatus("DOWN");
                    history.setResponseTimeMs(null);
                    history.setErrorMessage(ex.getMessage());

                    incidentService.createIncident(service, ex.getMessage());

                    log.warn("Service {} is DOWN: {}",
                            service.getName(), ex.getMessage());
                }

            LocalDateTime checkedAt = LocalDateTime.now();

            service.setLastCheckedAt(checkedAt);
            history.setCheckedAt(checkedAt);

            serviceRepository.save(service);
            historyRepository.save(history);
        }
        
         
    }

    @Override
    public Page<ServiceHealthHistory> getHealthHistory(
            Long serviceId, int page, int size) {

        log.info("Fetching health history for service ID: {}", serviceId);

        Pageable pageable = PageRequest.of(page, size);

        return historyRepository
                .findByMonitoredServiceIdOrderByCheckedAtDesc(serviceId, pageable);
    }
}
