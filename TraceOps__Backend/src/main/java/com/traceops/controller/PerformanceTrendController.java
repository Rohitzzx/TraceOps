
package com.traceops.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.traceops.dto.PerformanceTrendDTO;
import com.traceops.service.PerformanceTrendService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class PerformanceTrendController {

    private final PerformanceTrendService trendService;

    @GetMapping("/{serviceId}/trends")
    public ResponseEntity<List<PerformanceTrendDTO>> getTrends(
            @PathVariable Long serviceId,
            @RequestParam(defaultValue = "24") int hours) {

        return ResponseEntity.ok(
                trendService.getPerformanceTrends(serviceId, hours));
    }
}
