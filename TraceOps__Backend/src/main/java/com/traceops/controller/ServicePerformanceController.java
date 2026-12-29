
package com.traceops.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.traceops.dto.ServicePerformanceDTO;
import com.traceops.service.ServicePerformanceService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class ServicePerformanceController {

    private final ServicePerformanceService performanceService;

    @GetMapping("/{serviceId}/performance")
    public ResponseEntity<ServicePerformanceDTO> getPerformance(
            @PathVariable Long serviceId,
            @RequestParam(defaultValue = "24") int hours) {

        return ResponseEntity.ok(
                performanceService.getPerformance(serviceId, hours));
    }
}
