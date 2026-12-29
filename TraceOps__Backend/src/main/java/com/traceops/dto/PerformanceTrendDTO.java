
package com.traceops.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PerformanceTrendDTO {

    private LocalDateTime checkedAt;
    private double responseTimeMs;
    private String status;
}
