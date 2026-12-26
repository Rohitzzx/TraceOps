
package com.traceops.serviceImpl;

import java.util.List;

import org.springframework.stereotype.Service;

import lombok.extern.slf4j.Slf4j;

import com.traceops.entity.MonitoredService;
import com.traceops.repository.ServiceRepository;
import com.traceops.service.ServiceManagementService;

@Service
@Slf4j
public class ServiceManagementServiceImpl implements ServiceManagementService {

    private final ServiceRepository serviceRepository;

    public ServiceManagementServiceImpl(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    @Override
    public MonitoredService registerService(MonitoredService service) {

        log.info("Registering new service: {}", service.getName());

        service.setStatus("UNKNOWN");

        MonitoredService savedService = serviceRepository.save(service);

        log.info("Service registered successfully with ID: {}", savedService.getId());

        return savedService;
    }

    @Override
    public List<MonitoredService> getAllServices() {

        log.info("Fetching all registered services");

        List<MonitoredService> services = serviceRepository.findAll();

        log.info("Total services found: {}", services.size());

        return services;
    }
}
