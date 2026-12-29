
package com.traceops.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.traceops.entity.MonitoredService;
import com.traceops.entity.ServiceHealthHistory;
import com.traceops.service.HealthMonitoringService;
import com.traceops.service.ServiceManagementService;
import com.traceops.serviceImpl.EmailNotificationService;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

    @Autowired
    ServiceManagementService serviceManagementService;

    @Autowired
    HealthMonitoringService healthMonitoringService;

    @Autowired
    EmailNotificationService emailNotificationService;

    @GetMapping("/test-email")
    public ResponseEntity<String> testEmail() {

        emailNotificationService.sendDownAlert(
                "TraceOps Test Service",
                "http://localhost:8080",
                "Testing Gmail SMTP configuration"
        );

        return ResponseEntity.ok("Test email triggered");
    }

    @PostMapping
    public MonitoredService registerService(
            @Valid @RequestBody MonitoredService service) {

        return serviceManagementService.registerService(service);
    }

    @GetMapping
    public List<MonitoredService> getAllServices() {

        return serviceManagementService.getAllServices();
    }

    @GetMapping("/{serviceId}/history")
    public ResponseEntity<Page<ServiceHealthHistory>> getHealthHistory(
            @PathVariable Long serviceId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Page<ServiceHealthHistory> history =
                healthMonitoringService.getHealthHistory(
                        serviceId, page, size);

        return ResponseEntity.ok(history);
    }

    @PutMapping("/{serviceId}")
    public ResponseEntity<MonitoredService> updateService(
            @PathVariable Long serviceId,
            @Valid @RequestBody MonitoredService updatedService) {

        MonitoredService service =
                serviceManagementService.updateService(
                        serviceId, updatedService);

        return ResponseEntity.ok(service);
    }

    @DeleteMapping("/{serviceId}")
    public ResponseEntity<Void> deleteService(
            @PathVariable Long serviceId) {

        serviceManagementService.deleteService(serviceId);

        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{serviceId}/pause")
    public ResponseEntity<String> pauseMonitoring(
            @PathVariable Long serviceId) {

        serviceManagementService.pauseMonitoring(serviceId);
        return ResponseEntity.ok("Monitoring paused successfully");
    }

    @PutMapping("/{serviceId}/resume")
    public ResponseEntity<String> resumeMonitoring(
            @PathVariable Long serviceId) {

        serviceManagementService.resumeMonitoring(serviceId);
        return ResponseEntity.ok("Monitoring resumed successfully");
    }
}
