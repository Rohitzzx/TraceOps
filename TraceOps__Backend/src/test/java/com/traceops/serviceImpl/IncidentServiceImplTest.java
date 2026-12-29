
package com.traceops.serviceImpl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.traceops.entity.Incident;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.IncidentRepository;

@ExtendWith(MockitoExtension.class)
class IncidentServiceImplTest {

    @Mock
    private IncidentRepository incidentRepository;

    @Mock
    private MonitoredService service;

    @InjectMocks
    private IncidentServiceImpl incidentService;

    private final Long serviceId = 10L;

    @BeforeEach
    void setUp() {
        lenient().when(service.getId()).thenReturn(serviceId);
        lenient().when(service.getName()).thenReturn("Spring MVC");
    }

    @Test
    void shouldCreateDownIncident() {

        when(incidentRepository
                .findByMonitoredServiceIdAndStatusAndTitle(
                        serviceId, "OPEN", "Spring MVC is Down"))
                .thenReturn(List.of());

        incidentService.createIncident(
                service, "Connection refused");

        ArgumentCaptor<Incident> captor =
                ArgumentCaptor.forClass(Incident.class);

        verify(incidentRepository).save(captor.capture());

        Incident savedIncident = captor.getValue();

        assertEquals("Spring MVC is Down",
                savedIncident.getTitle());

        assertEquals("Connection refused",
                savedIncident.getDescription());

        assertEquals("OPEN", savedIncident.getStatus());

        assertNotNull(savedIncident.getStartedAt());

        assertEquals(service, savedIncident.getMonitoredService());
    }

    @Test
    void shouldNotCreateDuplicateDownIncident() {

        Incident existingIncident = new Incident();

        when(incidentRepository
                .findByMonitoredServiceIdAndStatusAndTitle(
                        serviceId, "OPEN", "Spring MVC is Down"))
                .thenReturn(List.of(existingIncident));

        incidentService.createIncident(
                service, "Connection refused");

        verify(incidentRepository,
                org.mockito.Mockito.never())
                .save(any(Incident.class));
    }

    @Test
    void shouldResolveDownIncident() {

        Incident incident = new Incident();

        when(incidentRepository
                .findByMonitoredServiceIdAndStatusAndTitle(
                        serviceId, "OPEN", "Spring MVC is Down"))
                .thenReturn(List.of(incident));

        incidentService.resolveIncident(service);

        assertEquals("RESOLVED", incident.getStatus());
        assertNotNull(incident.getResolvedAt());

        verify(incidentRepository).saveAll(
                eq(List.of(incident)));
    }

    @Test
    void shouldCreateHighResponseTimeIncident() {

        when(incidentRepository
                .findByMonitoredServiceIdAndStatusAndTitle(
                        serviceId, "OPEN",
                        "Spring MVC - High Response Time"))
                .thenReturn(List.of());

        incidentService.createHighResponseTimeIncident(
                service, 900L, 500L);

        ArgumentCaptor<Incident> captor =
                ArgumentCaptor.forClass(Incident.class);

        verify(incidentRepository).save(captor.capture());

        Incident savedIncident = captor.getValue();

        assertEquals(
                "Spring MVC - High Response Time",
                savedIncident.getTitle());

        assertEquals("OPEN", savedIncident.getStatus());

        assertNotNull(savedIncident.getStartedAt());

        assertEquals(service, savedIncident.getMonitoredService());

        assertEquals(
                true,
                savedIncident.getDescription().contains("900 ms"));

        assertEquals(
                true,
                savedIncident.getDescription().contains("500 ms"));
    }

    @Test
    void shouldNotCreateDuplicateHighResponseTimeIncident() {

        Incident existingIncident = new Incident();

        when(incidentRepository
                .findByMonitoredServiceIdAndStatusAndTitle(
                        serviceId, "OPEN",
                        "Spring MVC - High Response Time"))
                .thenReturn(List.of(existingIncident));

        incidentService.createHighResponseTimeIncident(
                service, 900L, 500L);

        verify(incidentRepository,
                org.mockito.Mockito.never())
                .save(any(Incident.class));
    }

    @Test
    void shouldResolveHighResponseTimeIncident() {

        Incident incident = new Incident();

        when(incidentRepository
                .findByMonitoredServiceIdAndStatusAndTitle(
                        serviceId, "OPEN",
                        "Spring MVC - High Response Time"))
                .thenReturn(List.of(incident));

        incidentService.resolveHighResponseTimeIncident(service);

        assertEquals("RESOLVED", incident.getStatus());
        assertNotNull(incident.getResolvedAt());

        verify(incidentRepository).saveAll(
                eq(List.of(incident)));
    }

    @Test
    void shouldNotSaveAnythingWhenNoDownIncidentExists() {

        when(incidentRepository
                .findByMonitoredServiceIdAndStatusAndTitle(
                        serviceId, "OPEN", "Spring MVC is Down"))
                .thenReturn(List.of());

        incidentService.resolveIncident(service);

        verify(incidentRepository,
                org.mockito.Mockito.never())
                .saveAll(any());
    }

    @Test
    void shouldNotSaveAnythingWhenNoHighResponseIncidentExists() {

        when(incidentRepository
                .findByMonitoredServiceIdAndStatusAndTitle(
                        serviceId, "OPEN",
                        "Spring MVC - High Response Time"))
                .thenReturn(List.of());

        incidentService.resolveHighResponseTimeIncident(service);

        verify(incidentRepository,
                org.mockito.Mockito.never())
                .saveAll(any());
    }
}
