
package com.traceops.serviceImpl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.lenient;

import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.traceops.dto.UptimeReportDTO;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.ServiceHealthHistoryRepository;
import com.traceops.repository.ServiceRepository;

@ExtendWith(MockitoExtension.class)
class UptimeReportServiceImplTest {

    @Mock
    private ServiceRepository serviceRepository;

    @Mock
    private ServiceHealthHistoryRepository historyRepository;

    @Mock
    private MonitoredService service;

    @InjectMocks
    private UptimeReportServiceImpl uptimeReportService;

    private final Long serviceId = 10L;

    @BeforeEach
    void setUp() {

        lenient().when(serviceRepository.findById(serviceId))
                .thenReturn(Optional.of(service));

        lenient().when(service.getId())
                .thenReturn(serviceId);

        lenient().when(service.getName())
                .thenReturn("Spring MVC");

        lenient().when(service.getResponseTimeThresholdMs())
                .thenReturn(500L);
    }

    @Test
    void shouldGenerateSuccessfulUptimeReport() {

        when(historyRepository.countTotalChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(100L);

        when(historyRepository.countSuccessfulChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(95L);

        when(historyRepository.countFailedChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(5L);

        when(historyRepository.getAverageResponseTime(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(120.5);

        when(historyRepository.getMinimumResponseTime(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(50L);

        when(historyRepository.getMaximumResponseTime(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(450L);

        when(historyRepository.countSlowChecks(
                eq(serviceId), any(LocalDateTime.class), eq(500L)))
                .thenReturn(3L);

        UptimeReportDTO report =
                uptimeReportService.getUptimeReport(serviceId, "24H");

        assertEquals(serviceId, report.getServiceId());
        assertEquals("Spring MVC", report.getServiceName());
        assertEquals("24H", report.getPeriod());

        assertEquals(100L, report.getTotalChecks());
        assertEquals(95L, report.getSuccessfulChecks());
        assertEquals(5L, report.getFailedChecks());

        assertEquals(95.0, report.getUptimePercentage());

        assertEquals(120.5, report.getAverageResponseTime());
        assertEquals(50L, report.getMinimumResponseTime());
        assertEquals(450L, report.getMaximumResponseTime());

        assertEquals(3L, report.getSlowChecks());
    }

    @Test
    void shouldCalculateZeroUptimeWhenNoChecksExist() {

        when(historyRepository.countTotalChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(0L);

        when(historyRepository.countSuccessfulChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(0L);

        when(historyRepository.countFailedChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(0L);

        when(historyRepository.getAverageResponseTime(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(null);

        when(historyRepository.getMinimumResponseTime(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(null);

        when(historyRepository.getMaximumResponseTime(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(null);

        when(historyRepository.countSlowChecks(
                eq(serviceId), any(LocalDateTime.class), eq(500L)))
                .thenReturn(0L);

        UptimeReportDTO report =
                uptimeReportService.getUptimeReport(serviceId, "24H");

        assertEquals(0.0, report.getUptimePercentage());
        assertEquals(0L, report.getTotalChecks());
        assertEquals(0L, report.getSuccessfulChecks());
        assertEquals(0L, report.getFailedChecks());

        assertNull(report.getAverageResponseTime());
        assertNull(report.getMinimumResponseTime());
        assertNull(report.getMaximumResponseTime());
    }

    @Test
    void shouldAcceptSevenDayPeriod() {

        uptimeReportService.getUptimeReport(serviceId, "7D");

        ArgumentCaptor<LocalDateTime> captor =
                ArgumentCaptor.forClass(LocalDateTime.class);

        verify(historyRepository).countTotalChecks(
                eq(serviceId), captor.capture());

        LocalDateTime startDate = captor.getValue();

        assertEquals(
                LocalDateTime.now().getDayOfYear(),
                startDate.plusDays(7).getDayOfYear()
        );
    }

    @Test
    void shouldAcceptThirtyDayPeriod() {

        uptimeReportService.getUptimeReport(serviceId, "30D");

        ArgumentCaptor<LocalDateTime> captor =
                ArgumentCaptor.forClass(LocalDateTime.class);

        verify(historyRepository).countTotalChecks(
                eq(serviceId), captor.capture());

        LocalDateTime startDate = captor.getValue();

        assertEquals(
                LocalDateTime.now().getDayOfYear(),
                startDate.plusDays(30).getDayOfYear()
        );
    }

    @Test
    void shouldAcceptLowercasePeriod() {

        when(historyRepository.countTotalChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(10L);

        when(historyRepository.countSuccessfulChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(8L);

        when(historyRepository.countFailedChecks(
                eq(serviceId), any(LocalDateTime.class)))
                .thenReturn(2L);

        when(historyRepository.countSlowChecks(
                eq(serviceId), any(LocalDateTime.class), eq(500L)))
                .thenReturn(0L);

        UptimeReportDTO report =
                uptimeReportService.getUptimeReport(serviceId, "24h");

        assertEquals("24H", report.getPeriod());
        assertEquals(80.0, report.getUptimePercentage());
    }

    @Test
    void shouldThrowExceptionForInvalidPeriod() {

        assertThrows(
                IllegalArgumentException.class,
                () -> uptimeReportService.getUptimeReport(
                        serviceId, "5D")
        );

        verifyNoInteractions(serviceRepository, historyRepository);
    }

    @Test
    void shouldThrowExceptionForNullPeriod() {

        assertThrows(
                IllegalArgumentException.class,
                () -> uptimeReportService.getUptimeReport(
                        serviceId, null)
        );

        verifyNoInteractions(serviceRepository, historyRepository);
    }

    @Test
    void shouldThrowExceptionWhenServiceDoesNotExist() {

        when(serviceRepository.findById(serviceId))
                .thenReturn(Optional.empty());

        assertThrows(
                RuntimeException.class,
                () -> uptimeReportService.getUptimeReport(
                        serviceId, "24H")
        );

        verify(serviceRepository).findById(serviceId);
    }
}
