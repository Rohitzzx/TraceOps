
package com.traceops.serviceImpl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.traceops.dto.DashboardSummaryResponse;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.IncidentRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.DashboardService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final ServiceRepository serviceRepository;
    private final IncidentRepository incidentRepository;
    private final ServiceHealthHistoryRepository historyRepository;

    @Override
    public DashboardSummaryResponse getDashboardSummary() {

        List<MonitoredService> services = serviceRepository.findAll();

        long totalServices = services.size();

        long pausedServices = services.stream()
                .filter(service ->
                        !Boolean.TRUE.equals(service.getMonitoringEnabled()))
                .count();

        long upServices = services.stream()
                .filter(service ->
                        Boolean.TRUE.equals(service.getMonitoringEnabled())
                        && "UP".equalsIgnoreCase(service.getStatus()))
                .count();

        long downServices = services.stream()
                .filter(service ->
                        Boolean.TRUE.equals(service.getMonitoringEnabled())
                        && "DOWN".equalsIgnoreCase(service.getStatus()))
                .count();

        long openIncidents =
                incidentRepository.findByStatus("OPEN").size();

        long totalChecks =
                historyRepository.countForEnabledServices();

        long successfulChecks =
                historyRepository.countByStatusForEnabledServices("UP");

        double uptime = 0.0;

        if (totalChecks > 0) {
            uptime = (successfulChecks * 100.0) / totalChecks;
            uptime = Math.round(uptime * 100.0) / 100.0;
        }

        return new DashboardSummaryResponse(
                totalServices,
                upServices,
                downServices,
                pausedServices,
                openIncidents,
                uptime
        );
    }
}
