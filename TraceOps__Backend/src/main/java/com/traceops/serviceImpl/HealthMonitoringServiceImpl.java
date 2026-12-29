
package com.traceops.serviceImpl;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.traceops.entity.MonitoredService;
import com.traceops.entity.ServiceHealthHistory;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.HealthMonitoringService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class HealthMonitoringServiceImpl implements HealthMonitoringService {

    private final ServiceRepository serviceRepository;
    private final ServiceHealthHistoryRepository historyRepository;
    private final HealthCheckProcessor healthCheckProcessor;

    public HealthMonitoringServiceImpl(
            ServiceRepository serviceRepository,
            ServiceHealthHistoryRepository historyRepository,
            HealthCheckProcessor healthCheckProcessor) {

        this.serviceRepository = serviceRepository;
        this.historyRepository = historyRepository;
        this.healthCheckProcessor = healthCheckProcessor;
    }

    @Override
    @Scheduled(initialDelay = 15000, fixedRate = 10000)
    public void monitorServices() {

        log.info("Starting automatic health monitoring");

        List<Long> serviceIds = serviceRepository.findAll()
                .stream()
                .filter(service -> Boolean.TRUE.equals(service.getMonitoringEnabled()))
                .map(MonitoredService::getId)
                .toList();

        for (Long serviceId : serviceIds) {
            try {
                healthCheckProcessor.checkService(serviceId);
            } catch (Exception ex) {
                log.error("Health check failed for service ID: {}",
                        serviceId, ex);
            }
        }
    }	

    @Override
    public Page<ServiceHealthHistory> getHealthHistory(
            Long serviceId, int page, int size) {

        log.info("Fetching health history for service ID: {}", serviceId);

        Pageable pageable = PageRequest.of(page, size);

        return historyRepository
                .findByMonitoredServiceIdOrderByCheckedAtDesc(
                        serviceId, pageable);
    }
}
