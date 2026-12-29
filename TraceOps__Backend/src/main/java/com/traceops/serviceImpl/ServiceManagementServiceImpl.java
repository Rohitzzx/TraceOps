
package com.traceops.serviceImpl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import lombok.extern.slf4j.Slf4j;

import com.traceops.entity.MonitoredService;
import com.traceops.entity.Incident;
import com.traceops.exception.ResourceNotFoundException;
import com.traceops.exception.ResourceConflictException;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.IncidentRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.ServiceManagementService;

@Service
@Slf4j
public class ServiceManagementServiceImpl
        implements ServiceManagementService {

    private final ServiceRepository serviceRepository;
    private final IncidentRepository incidentRepository;
    private final ServiceHealthHistoryRepository historyRepository;

    public ServiceManagementServiceImpl(
            ServiceRepository serviceRepository,
            IncidentRepository incidentRepository,
            ServiceHealthHistoryRepository historyRepository) {

        this.serviceRepository = serviceRepository;
        this.incidentRepository = incidentRepository;
        this.historyRepository = historyRepository;
    }

    @Override
    public MonitoredService registerService(MonitoredService service) {

        log.info("Registering new service: {}", service.getName());

        service.setStatus("UNKNOWN");

        MonitoredService savedService = serviceRepository.save(service);

        log.info("Service registered successfully with ID: {}",
                savedService.getId());

        return savedService;
    }

    @Override
    public List<MonitoredService> getAllServices() {

        log.info("Fetching all registered services");

        List<MonitoredService> services = serviceRepository.findAll();

        log.info("Total services found: {}", services.size());

        return services;
    }

    @Override
    @Transactional
    public MonitoredService updateService(
            Long serviceId, MonitoredService updatedService) {

        MonitoredService existingService =
                serviceRepository.findByIdForUpdate(serviceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Service not found with ID: " + serviceId));

        if (!StringUtils.hasText(updatedService.getName())
                || !StringUtils.hasText(updatedService.getUrl())
                || !StringUtils.hasText(updatedService.getHealthEndpoint())
                || !StringUtils.hasText(updatedService.getEnvironment())) {

            throw new IllegalArgumentException(
                    "Name, URL, health endpoint and environment are required");
        }

        Long threshold = updatedService.getResponseTimeThresholdMs();

        if (threshold != null && (threshold < 100 || threshold > 60000)) {
            throw new IllegalArgumentException(
                    "Threshold must be between 100 and 60000 ms");
        }

        existingService.setName(updatedService.getName());
        existingService.setUrl(updatedService.getUrl());
        existingService.setHealthEndpoint(updatedService.getHealthEndpoint());
        existingService.setEnvironment(updatedService.getEnvironment());

        if (threshold != null) {
            existingService.setResponseTimeThresholdMs(threshold);
        }

        log.info("Updating monitored service with ID: {}", serviceId);

        return serviceRepository.save(existingService);
    }

    @Override
    @Transactional
    public void deleteService(Long serviceId) {

        MonitoredService service =
                serviceRepository.findByIdForUpdate(serviceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Service not found with ID: " + serviceId));

        List<Incident> openIncidents =
                incidentRepository.findByMonitoredServiceIdAndStatus(
                        serviceId, "OPEN");

        if (!openIncidents.isEmpty()) {
            throw new ResourceConflictException(
                    "Cannot delete service because it has open incidents");
        }

        log.info("Deleting health history for service ID: {}", serviceId);

        historyRepository.deleteByMonitoredServiceId(serviceId);

        log.info("Deleting resolved incidents for service ID: {}", serviceId);

        incidentRepository.deleteByMonitoredServiceId(serviceId);

        serviceRepository.delete(service);

        log.info("Service deleted successfully with ID: {}", serviceId);
    }

    @Override
    @Transactional
    public void pauseMonitoring(Long serviceId) {

        MonitoredService service =
                serviceRepository.findByIdForUpdate(serviceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Service not found with ID: " + serviceId));

        service.setMonitoringEnabled(false);
        service.setStatus("PAUSED");

        serviceRepository.save(service);

        log.info("Monitoring paused for service ID: {}", serviceId);
    }

    @Override
    @Transactional
    public void resumeMonitoring(Long serviceId) {

        MonitoredService service =
                serviceRepository.findByIdForUpdate(serviceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Service not found with ID: " + serviceId));

        service.setMonitoringEnabled(true);
        service.setStatus("UNKNOWN");

        serviceRepository.save(service);

        log.info("Monitoring resumed for service ID: {}", serviceId);
    }
}
