
package com.traceops.serviceImpl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.traceops.dto.PerformanceTrendDTO;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.PerformanceTrendService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PerformanceTrendServiceImpl
        implements PerformanceTrendService {

    private final ServiceRepository serviceRepository;
    private final ServiceHealthHistoryRepository historyRepository;

    @Override
    public List<PerformanceTrendDTO> getPerformanceTrends(
            Long serviceId, int hours) {

        if (hours < 1 || hours > 720) {
            throw new IllegalArgumentException(
                    "Hours must be between 1 and 720");
        }

        serviceRepository.findById(serviceId)
                .orElseThrow(() ->
                        new RuntimeException("Service not found"));

        LocalDateTime startDate = LocalDateTime.now().minusHours(hours);

        return historyRepository
                .findByMonitoredServiceIdAndCheckedAtAfterOrderByCheckedAtAsc(
                        serviceId, startDate)
                .stream()
                .map(history -> new PerformanceTrendDTO(
                        history.getCheckedAt(),
                        history.getResponseTimeMs() == null
                                ? 0.0
                                : history.getResponseTimeMs(),
                        history.getStatus()))
                .toList();
    }
}
