
package com.traceops.serviceImpl;

import java.time.LocalDateTime;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.traceops.dto.UptimeReportDTO;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.ServiceRepository;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.service.UptimeReportService;

@Service
@Transactional(readOnly = true)
public class UptimeReportServiceImpl implements UptimeReportService {

    private final ServiceRepository serviceRepository;
    private final ServiceHealthHistoryRepository historyRepository;

    public UptimeReportServiceImpl(
            ServiceRepository serviceRepository,
            ServiceHealthHistoryRepository historyRepository) {

        this.serviceRepository = serviceRepository;
        this.historyRepository = historyRepository;
    }

    @Override
    public UptimeReportDTO getUptimeReport(
            Long serviceId, String period) {

        LocalDateTime startDate = getStartDate(period);

        MonitoredService service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new RuntimeException(
                        "Service not found with ID: " + serviceId));

        long totalChecks =
                historyRepository.countTotalChecks(serviceId, startDate);

        long successfulChecks =
                historyRepository.countSuccessfulChecks(
                        serviceId, startDate);

        long failedChecks =
                historyRepository.countFailedChecks(
                        serviceId, startDate);

        Double averageResponseTime =
                historyRepository.getAverageResponseTime(
                        serviceId, startDate);

        Long minimumResponseTime =
                historyRepository.getMinimumResponseTime(
                        serviceId, startDate);

        Long maximumResponseTime =
                historyRepository.getMaximumResponseTime(
                        serviceId, startDate);

        long slowChecks = historyRepository.countSlowChecks(
                serviceId,
                startDate,
                service.getResponseTimeThresholdMs() == null
                        ? 0L
                        : service.getResponseTimeThresholdMs());

        double uptimePercentage = totalChecks == 0
                ? 0.0
                : (successfulChecks * 100.0) / totalChecks;

        UptimeReportDTO report = new UptimeReportDTO();

        report.setServiceId(service.getId());
        report.setServiceName(service.getName());
        report.setPeriod(period.toUpperCase(Locale.ROOT));

        report.setTotalChecks(totalChecks);
        report.setSuccessfulChecks(successfulChecks);
        report.setFailedChecks(failedChecks);

        report.setUptimePercentage(
                Math.round(uptimePercentage * 100.0) / 100.0);

        report.setAverageResponseTime(averageResponseTime);
        report.setMinimumResponseTime(minimumResponseTime);
        report.setMaximumResponseTime(maximumResponseTime);
        report.setSlowChecks(slowChecks);

        return report;
    }

    private LocalDateTime getStartDate(String period) {

        if (period == null) {
            throw new IllegalArgumentException(
                    "Report period is required");
        }

        return switch (period.toUpperCase(Locale.ROOT)) {
            case "24H" -> LocalDateTime.now().minusHours(24);
            case "7D" -> LocalDateTime.now().minusDays(7);
            case "30D" -> LocalDateTime.now().minusDays(30);
            default -> throw new IllegalArgumentException(
                    "Invalid period. Use 24H, 7D or 30D");
        };
    }
}
