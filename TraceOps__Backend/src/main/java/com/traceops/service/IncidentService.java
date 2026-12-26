
package com.traceops.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;

import com.traceops.dto.IncidentResponseDTO;
import com.traceops.entity.MonitoredService;

public interface IncidentService {

    void createIncident(MonitoredService service, String errorMessage);

    void resolveIncident(MonitoredService service);

    List<IncidentResponseDTO> getAllIncidents();

    Page<IncidentResponseDTO> getAllIncidents(int page, int size);

    Optional<IncidentResponseDTO> getIncidentById(Long id);

    List<IncidentResponseDTO> getOpenIncidents();

    IncidentResponseDTO updateIncidentStatus(Long id, String status);

    List<IncidentResponseDTO> getIncidentsByServiceId(Long serviceId);

    List<IncidentResponseDTO> getIncidentsByStatus(String status);
}
