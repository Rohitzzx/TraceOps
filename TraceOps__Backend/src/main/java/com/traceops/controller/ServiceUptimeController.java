
package com.traceops.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.traceops.dto.ServiceUptimeDTO;
import com.traceops.service.ServiceUptimeService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class ServiceUptimeController {

    private final ServiceUptimeService serviceUptimeService;

    @GetMapping("/{serviceId}/uptime")
    public ResponseEntity<ServiceUptimeDTO> getServiceUptime(
            @PathVariable Long serviceId,
            @RequestParam(defaultValue = "24") int hours) {

        return ResponseEntity.ok(
                serviceUptimeService.getServiceUptime(serviceId, hours));
    }
}
