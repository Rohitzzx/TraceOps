
package com.traceops.serviceImpl;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.traceops.dto.ServicePerformanceDTO;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.ServicePerformanceService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ServicePerformanceServiceImpl
        implements ServicePerformanceService {

    private final ServiceRepository serviceRepository;
    private final ServiceHealthHistoryRepository historyRepository;

    @Override
    public ServicePerformanceDTO getPerformance(Long serviceId, int hours) {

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

        Double average =
                historyRepository.getAverageResponseTime(serviceId, startDate);

        Long minimum =
                historyRepository.getMinimumResponseTime(serviceId, startDate);

        Long maximum =
                historyRepository.getMaximumResponseTime(serviceId, startDate);
        long slowChecks =
                historyRepository.countSlowChecks(
                        serviceId,
                        startDate,
                        service.getResponseTimeThresholdMs());

        return new ServicePerformanceDTO(
                service.getId(),
                service.getName(),
                totalChecks,
                average == null ? 0.0 : average,
                minimum == null ? 0L : minimum,
                maximum == null ? 0L : maximum,
                slowChecks
        );
    }
}
