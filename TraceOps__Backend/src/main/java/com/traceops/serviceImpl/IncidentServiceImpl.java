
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

    private static final String OPEN = "OPEN";
    private static final String RESOLVED = "RESOLVED";

    private final IncidentRepository incidentRepository;

    public IncidentServiceImpl(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    // Create incident when service goes DOWN
    @Override
    @Transactional
    public void createIncident(
            MonitoredService service, String errorMessage) {

        List<Incident> existingIncidents =
                incidentRepository.findByMonitoredServiceIdAndStatusAndTitle(
                        service.getId(),
                        OPEN,
                        service.getName() + " is Down");

        if (!existingIncidents.isEmpty()) {
            log.info("Open DOWN incident already exists for {}",
                    service.getName());
            return;
        }

        Incident incident = new Incident();
        incident.setTitle(service.getName() + " is Down");
        incident.setDescription(errorMessage);
        incident.setStatus(OPEN);
        incident.setStartedAt(LocalDateTime.now());
        incident.setMonitoredService(service);

        incidentRepository.save(incident);

        log.warn("DOWN incident created for {}", service.getName());
    }

    // Resolve only DOWN incidents when service recovers
    @Override
    @Transactional
    public void resolveIncident(MonitoredService service) {

        List<Incident> existingIncidents =
                incidentRepository.findByMonitoredServiceIdAndStatusAndTitle(
                        service.getId(),
                        OPEN,
                        service.getName() + " is Down");

        resolveMatchingIncidents(existingIncidents);

        if (!existingIncidents.isEmpty()) {
            log.info("DOWN incidents resolved for {}",
                    service.getName());
        }
    }

    // Create high response-time incident
    @Override
    @Transactional
    public void createHighResponseTimeIncident(
            MonitoredService service,
            long responseTime,
            long threshold) {

        String title = service.getName() + " - High Response Time";

        List<Incident> existingIncidents =
                incidentRepository.findByMonitoredServiceIdAndStatusAndTitle(
                        service.getId(), OPEN, title);

        if (!existingIncidents.isEmpty()) {
            log.info("High response-time incident already exists for {}",
                    service.getName());
            return;
        }

        Incident incident = new Incident();

        incident.setTitle(title);

        incident.setDescription(
                "Service is responding slower than the configured threshold. "
                + "Actual response time: " + responseTime + " ms. "
                + "Configured threshold: " + threshold + " ms.");

        incident.setStatus(OPEN);
        incident.setStartedAt(LocalDateTime.now());
        incident.setMonitoredService(service);

        incidentRepository.save(incident);

        log.warn(
                "High response-time incident created for {}. Response: {} ms, Threshold: {} ms",
                service.getName(), responseTime, threshold);
    }

    // Resolve only high response-time incidents
    @Override
    @Transactional
    public void resolveHighResponseTimeIncident(
            MonitoredService service) {

        String title = service.getName() + " - High Response Time";

        List<Incident> existingIncidents =
                incidentRepository.findByMonitoredServiceIdAndStatusAndTitle(
                        service.getId(), OPEN, title);

        resolveMatchingIncidents(existingIncidents);

        if (!existingIncidents.isEmpty()) {
            log.info("High response-time incident resolved for {}",
                    service.getName());
        }
    }

    // Common incident resolution logic
    private void resolveMatchingIncidents(List<Incident> incidents) {

        for (Incident incident : incidents) {
            incident.setStatus(RESOLVED);
            incident.setResolvedAt(LocalDateTime.now());
        }

        if (!incidents.isEmpty()) {
            incidentRepository.saveAll(incidents);
        }
    }

    // Convert entity into DTO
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

    // Get paginated incidents
    @Override
    @Transactional(readOnly = true)
    public Page<IncidentResponseDTO> getAllIncidents(
            int page, int size) {

        log.info("Fetching incidents - page: {}, size: {}",
                page, size);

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

        return incidentRepository.findByStatus(OPEN)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Manually update incident status
    @Override
    @Transactional
    public IncidentResponseDTO updateIncidentStatus(
            Long id, String status) {

        log.info("Updating incident status for ID: {}", id);

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Incident not found with ID: " + id));

        if (!OPEN.equals(status) && !RESOLVED.equals(status)) {
            throw new IllegalArgumentException(
                    "Invalid incident status");
        }

        incident.setStatus(status);

        if (RESOLVED.equals(status)) {
            incident.setResolvedAt(LocalDateTime.now());
        } else {
            incident.setResolvedAt(null);
        }

        Incident updatedIncident =
                incidentRepository.save(incident);

        log.info("Incident {} status updated to {}",
                id, status);

        return mapToDTO(updatedIncident);
    }

    // Get incidents by service ID
    @Override
    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getIncidentsByServiceId(
            Long serviceId) {

        log.info("Fetching incidents for service ID: {}", serviceId);

        return incidentRepository.findByMonitoredServiceId(serviceId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Get incidents by status
    @Override
    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getIncidentsByStatus(
            String status) {

        log.info("Fetching incidents with status: {}", status);

        return incidentRepository.findByStatus(status)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }
}
