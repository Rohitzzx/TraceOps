package com.traceops.dto;

import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IncidentResponseDTO {

    private Long id;

    private String serviceName;

    private String title;

    private String description;

    private String status;

    private LocalDateTime startedAt;

    private LocalDateTime resolvedAt;
}