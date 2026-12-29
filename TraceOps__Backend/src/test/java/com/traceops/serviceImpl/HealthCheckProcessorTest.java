
package com.traceops.serviceImpl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import com.sun.net.httpserver.HttpServer;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.traceops.entity.MonitoredService;
import com.traceops.entity.ServiceHealthHistory;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.repository.ServiceRepository;
import com.traceops.service.IncidentService;

@ExtendWith(MockitoExtension.class)
class HealthCheckProcessorTest {

    @Mock
    private ServiceRepository serviceRepository;

    @Mock
    private ServiceHealthHistoryRepository historyRepository;

    @Mock
    private IncidentService incidentService;

    @Mock
    private EmailNotificationService emailNotificationService;

    @Mock
    private MonitoredService service;

    @InjectMocks
    private HealthCheckProcessor healthCheckProcessor;

    private HttpServer server;

    private AtomicReference<String> responseBody;

    private final Long serviceId = 10L;

    private String healthUrl;

    @BeforeEach
    void setUp() throws IOException {

        responseBody = new AtomicReference<>(
                "{\"status\":\"UP\"}");

        server = HttpServer.create(
                new InetSocketAddress("localhost", 0), 0);

        server.createContext("/actuator/health", exchange -> {

            byte[] response = responseBody.get()
                    .getBytes(StandardCharsets.UTF_8);

            exchange.getResponseHeaders().add(
                    "Content-Type", "application/json");

            exchange.sendResponseHeaders(200, response.length);

            try (var output = exchange.getResponseBody()) {
                output.write(response);
            }
        });

        server.start();

        healthUrl = "http://localhost:"
                + server.getAddress().getPort();

        lenient().when(
                serviceRepository.findByIdForUpdate(serviceId))
                .thenReturn(Optional.of(service));

        lenient().when(service.getId()).thenReturn(serviceId);
        lenient().when(service.getName()).thenReturn("Test Service");
        lenient().when(service.getUrl()).thenReturn(healthUrl);

        lenient().when(service.getHealthEndpoint())
                .thenReturn("/actuator/health");

        lenient().when(service.getResponseTimeThresholdMs())
                .thenReturn(10000L);
    }

    @AfterEach
    void tearDown() {

        if (server != null) {
            server.stop(0);
        }
    }

    @Test
    void shouldMarkServiceAsUp() {

        when(service.getStatus()).thenReturn("UP");

        responseBody.set("{\"status\":\"UP\"}");

        healthCheckProcessor.checkService(serviceId);

        verify(service).setStatus("UP");

        verify(incidentService).resolveIncident(service);

        verify(incidentService)
                .resolveHighResponseTimeIncident(service);

        verify(emailNotificationService, never())
                .sendDownAlert(any(), any(), any());

        verify(serviceRepository).save(service);

        verify(historyRepository)
                .save(any(ServiceHealthHistory.class));
    }

    @Test
    void shouldCreateIncidentWhenServiceGoesDown() {

        when(service.getStatus()).thenReturn("UP");

        responseBody.set("{\"status\":\"DOWN\"}");

        healthCheckProcessor.checkService(serviceId);

        verify(service).setStatus("DOWN");

        verify(incidentService)
                .resolveHighResponseTimeIncident(service);

        verify(incidentService).createIncident(
                service, "Health status: DOWN");

        verify(emailNotificationService).sendDownAlert(
                "Test Service",
                healthUrl + "/actuator/health",
                "Health status: DOWN");

        verify(serviceRepository).save(service);

        verify(historyRepository)
                .save(any(ServiceHealthHistory.class));
    }

    @Test
    void shouldNotCreateDuplicateIncidentWhenServiceIsAlreadyDown() {

        when(service.getStatus()).thenReturn("DOWN");

        responseBody.set("{\"status\":\"DOWN\"}");

        healthCheckProcessor.checkService(serviceId);

        verify(incidentService, never())
                .createIncident(any(), any());

        verify(emailNotificationService, never())
                .sendDownAlert(any(), any(), any());

        verify(serviceRepository).save(service);

        verify(historyRepository)
                .save(any(ServiceHealthHistory.class));
    }

    @Test
    void shouldSendRecoveryAlertWhenServiceComesBackUp() {

        when(service.getStatus()).thenReturn("DOWN");

        responseBody.set("{\"status\":\"UP\"}");

        healthCheckProcessor.checkService(serviceId);

        verify(service).setStatus("UP");

        verify(incidentService).resolveIncident(service);

        verify(emailNotificationService).sendRecoveryAlert(
                "Test Service",
                healthUrl + "/actuator/health");

        verify(incidentService)
                .resolveHighResponseTimeIncident(service);
    }

    @Test
    void shouldSaveDownHistoryWhenHealthEndpointThrowsError()
            throws IOException {

        when(service.getStatus()).thenReturn("UP");

        server.removeContext("/actuator/health");

        server.createContext("/actuator/health", exchange -> {
            exchange.sendResponseHeaders(503, -1);
            exchange.close();
        });

        healthCheckProcessor.checkService(serviceId);

        verify(service).setStatus("DOWN");

        org.mockito.ArgumentCaptor<ServiceHealthHistory> captor =
                org.mockito.ArgumentCaptor.forClass(
                        ServiceHealthHistory.class);

        verify(historyRepository).save(captor.capture());

        ServiceHealthHistory history = captor.getValue();

        assertEquals("DOWN", history.getStatus());
        assertNotNull(history.getErrorMessage());

        verify(incidentService).createIncident(
                service, history.getErrorMessage());

        verify(emailNotificationService).sendDownAlert(
                "Test Service",
                healthUrl + "/actuator/health",
                history.getErrorMessage());
    }

    @Test
    void shouldDoNothingWhenServiceDoesNotExist() {

        when(serviceRepository.findByIdForUpdate(serviceId))
                .thenReturn(Optional.empty());

        healthCheckProcessor.checkService(serviceId);

        verify(serviceRepository)
                .findByIdForUpdate(serviceId);

        verify(serviceRepository, never()).save(any());

        verify(historyRepository, never()).save(any());

        verify(incidentService, never())
                .createIncident(any(), any());
    }
}
