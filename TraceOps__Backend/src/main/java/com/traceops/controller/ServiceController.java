
package com.traceops.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.traceops.entity.MonitoredService;
import com.traceops.entity.ServiceHealthHistory;
import com.traceops.service.HealthMonitoringService;
import com.traceops.service.ServiceManagementService;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

     @Autowired
     ServiceManagementService serviceManagementService;
     
     @Autowired
     HealthMonitoringService healthMonitoringService;

    @PostMapping
    public MonitoredService registerService(@RequestBody MonitoredService service) {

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
                healthMonitoringService.getHealthHistory(serviceId, page, size);

        return ResponseEntity.ok(history);
    }
}
