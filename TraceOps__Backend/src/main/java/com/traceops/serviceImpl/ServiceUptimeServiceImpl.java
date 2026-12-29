
package com.traceops.serviceImpl;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.traceops.dto.ServiceUptimeDTO;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.ServiceUptimeService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ServiceUptimeServiceImpl implements ServiceUptimeService {

    private final ServiceRepository serviceRepository;
    private final ServiceHealthHistoryRepository historyRepository;

    @Override
    public ServiceUptimeDTO getServiceUptime(Long serviceId, int hours) {

        if (hours < 1 || hours > 720) {
            throw new IllegalArgumentException(
                    "Hours must be between 1 and 720");
        }

        MonitoredService service = serviceRepository.findById(serviceId)
                .orElseThrow(() ->
                        new RuntimeException("Service not found"));

        LocalDateTime startDate = LocalDateTime.now().minusHours(hours);

        long totalChecks =
                historyRepository.countTotalChecks(serviceId, startDate);

        long successfulChecks =
                historyRepository.countSuccessfulChecks(serviceId, startDate);

        long failedChecks = totalChecks - successfulChecks;

        double uptimePercentage = totalChecks == 0
                ? 0.0
                : (successfulChecks * 100.0) / totalChecks;

        Double averageResponseTime =
                historyRepository.getAverageResponseTime(serviceId, startDate);

        return new ServiceUptimeDTO(
                service.getId(),
                service.getName(),
                totalChecks,
                successfulChecks,
                failedChecks,
                Math.round(uptimePercentage * 100.0) / 100.0,
                averageResponseTime == null ? 0.0 : averageResponseTime
        );
    }
}
