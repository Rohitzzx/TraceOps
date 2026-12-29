
package com.traceops.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;

import com.traceops.dto.IncidentResponseDTO;
import com.traceops.entity.MonitoredService;

public interface IncidentService {

    // DOWN incidents
    void createIncident(MonitoredService service, String errorMessage);

    void resolveIncident(MonitoredService service);

    // High response-time incidents
    void createHighResponseTimeIncident(
            MonitoredService service,
            long responseTime,
            long threshold);

    void resolveHighResponseTimeIncident(MonitoredService service);

    // Incident retrieval
    List<IncidentResponseDTO> getAllIncidents();

    Page<IncidentResponseDTO> getAllIncidents(int page, int size);

    Optional<IncidentResponseDTO> getIncidentById(Long id);

    List<IncidentResponseDTO> getOpenIncidents();

    IncidentResponseDTO updateIncidentStatus(Long id, String status);

    List<IncidentResponseDTO> getIncidentsByServiceId(Long serviceId);

    List<IncidentResponseDTO> getIncidentsByStatus(String status);
}
