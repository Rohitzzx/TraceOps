
package com.traceops.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.traceops.dto.AlertThresholdRequest;
import com.traceops.entity.MonitoredService;
import com.traceops.repository.ServiceRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class AlertThresholdController {

    private final ServiceRepository serviceRepository;

    @PutMapping("/{serviceId}/threshold")
    public ResponseEntity<MonitoredService> updateThreshold(
            @PathVariable Long serviceId,
            @Valid @RequestBody AlertThresholdRequest request) {

        MonitoredService service = serviceRepository.findById(serviceId)
                .orElseThrow(() ->
                        new RuntimeException("Service not found"));

        service.setResponseTimeThresholdMs(
                request.getResponseTimeThresholdMs());

        return ResponseEntity.ok(serviceRepository.save(service));
    }
}
