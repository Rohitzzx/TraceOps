
package com.traceops.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.traceops.dto.UptimeReportDTO;
import com.traceops.service.UptimeReportService;

@RestController
@RequestMapping("/api/reports")
public class UptimeReportController {

    private final UptimeReportService uptimeReportService;

    public UptimeReportController(
            UptimeReportService uptimeReportService) {

        this.uptimeReportService = uptimeReportService;
    }

    @GetMapping("/uptime/{serviceId}")
    public ResponseEntity<UptimeReportDTO> getUptimeReport(
            @PathVariable Long serviceId,
            @RequestParam(defaultValue = "24H") String period) {

        UptimeReportDTO report =
                uptimeReportService.getUptimeReport(serviceId, period);

        return ResponseEntity.ok(report);
    }
}
