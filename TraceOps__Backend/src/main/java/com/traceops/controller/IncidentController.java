
package com.traceops.controller;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.traceops.dto.IncidentResponseDTO;
import com.traceops.service.IncidentService;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService incidentService;

    public IncidentController(IncidentService incidentService) {
        this.incidentService = incidentService;
    }

    @GetMapping
    public ResponseEntity<List<IncidentResponseDTO>> getAllIncidents() {

        return ResponseEntity.ok(incidentService.getAllIncidents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<IncidentResponseDTO> getIncidentById(
            @PathVariable Long id) {

        return incidentService.getIncidentById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/open")
    public ResponseEntity<List<IncidentResponseDTO>> getOpenIncidents() {

        return ResponseEntity.ok(incidentService.getOpenIncidents());
    }
    
    @PutMapping("/{id}/status")
    public ResponseEntity<IncidentResponseDTO> updateIncidentStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return ResponseEntity.ok(
                incidentService.updateIncidentStatus(id, status)
        );
    }
    
    @GetMapping("/service/{serviceId}")
    public ResponseEntity<List<IncidentResponseDTO>> getIncidentsByServiceId(
            @PathVariable Long serviceId) {

        return ResponseEntity.ok(
                incidentService.getIncidentsByServiceId(serviceId)
        );
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<List<IncidentResponseDTO>> getIncidentsByStatus(
            @PathVariable String status) {

        return ResponseEntity.ok(
                incidentService.getIncidentsByStatus(status.toUpperCase())
        );
    }
    
    @GetMapping("/page")
    public ResponseEntity<Page<IncidentResponseDTO>> getAllIncidents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(
                incidentService.getAllIncidents(page, size)
        );
    }
}
