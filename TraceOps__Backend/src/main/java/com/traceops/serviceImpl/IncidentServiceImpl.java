
package com.traceops.serviceImpl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.traceops.dto.IncidentResponseDTO;
import com.traceops.entity.Incident;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.IncidentRepository;
import com.traceops.service.IncidentService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class IncidentServiceImpl implements IncidentService {

    private final IncidentRepository incidentRepository;

    public IncidentServiceImpl(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    // Create a new incident when service goes DOWN
    @Override
    public void createIncident(MonitoredService service, String errorMessage) {

        List<Incident> existingIncidents =
                incidentRepository.findByMonitoredServiceIdAndStatus(
                        service.getId(), "OPEN");

        if (!existingIncidents.isEmpty()) {
            log.info("Open incident already exists for service: {}",
                    service.getName());
            return;
        }

        Incident incident = new Incident();
        incident.setTitle(service.getName() + " is Down");
        incident.setDescription(errorMessage);
        incident.setStatus("OPEN");
        incident.setStartedAt(LocalDateTime.now());
        incident.setMonitoredService(service);

        incidentRepository.save(incident);

        log.warn("New incident created for service: {}", service.getName());
    }

    // Resolve open incidents when service becomes UP
    @Override
    public void resolveIncident(MonitoredService service) {

        List<Incident> existingIncidents =
                incidentRepository.findByMonitoredServiceIdAndStatus(
                        service.getId(), "OPEN");

        if (existingIncidents.isEmpty()) {
            return;
        }

        for (Incident incident : existingIncidents) {
            incident.setStatus("RESOLVED");
            incident.setResolvedAt(LocalDateTime.now());
            incidentRepository.save(incident);
        }

        log.info("Incidents resolved for service: {}", service.getName());
    }

    // Convert Incident entity into IncidentResponseDTO
    private IncidentResponseDTO mapToDTO(Incident incident) {

        IncidentResponseDTO dto = new IncidentResponseDTO();

        dto.setId(incident.getId());
        dto.setServiceName(incident.getMonitoredService().getName());
        dto.setTitle(incident.getTitle());
        dto.setDescription(incident.getDescription());
        dto.setStatus(incident.getStatus());
        dto.setStartedAt(incident.getStartedAt());
        dto.setResolvedAt(incident.getResolvedAt());

        return dto;
    }

    // Get all incidents
    @Override
    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getAllIncidents() {

        log.info("Fetching all incidents");

        return incidentRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Get all incidents with pagination
    @Override
    @Transactional(readOnly = true)
    public Page<IncidentResponseDTO> getAllIncidents(int page, int size) {

        log.info("Fetching incidents - page: {}, size: {}", page, size);

        Pageable pageable = PageRequest.of(page, size);

        return incidentRepository.findAll(pageable)
                .map(this::mapToDTO);
    }

    // Get incident by ID
    @Override
    @Transactional(readOnly = true)
    public Optional<IncidentResponseDTO> getIncidentById(Long id) {

        log.info("Fetching incident with ID: {}", id);

        return incidentRepository.findById(id)
                .map(this::mapToDTO);
    }

    // Get all open incidents
    @Override
    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getOpenIncidents() {

        log.info("Fetching all open incidents");

        return incidentRepository.findByStatus("OPEN")
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Update incident status
    @Override
    @Transactional
    public IncidentResponseDTO updateIncidentStatus(Long id, String status) {

        log.info("Updating incident status for ID: {}", id);

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Incident not found with ID: " + id));

        if (!status.equals("OPEN") && !status.equals("RESOLVED")) {
            throw new IllegalArgumentException("Invalid incident status");
        }

        incident.setStatus(status);

        if (status.equals("RESOLVED")) {
            incident.setResolvedAt(LocalDateTime.now());
        } else {
            incident.setResolvedAt(null);
        }

        Incident updatedIncident = incidentRepository.save(incident);

        log.info("Incident {} status updated to {}", id, status);

        return mapToDTO(updatedIncident);
    }

    // Get incidents by service ID
    @Override
    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getIncidentsByServiceId(Long serviceId) {

        log.info("Fetching incidents for service ID: {}", serviceId);

        return incidentRepository.findByMonitoredServiceId(serviceId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Get incidents by status
    @Override
    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getIncidentsByStatus(String status) {

        log.info("Fetching incidents with status: {}", status);

        return incidentRepository.findByStatus(status)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }
}
