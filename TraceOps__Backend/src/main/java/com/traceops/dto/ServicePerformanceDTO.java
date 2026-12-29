
package com.traceops.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ServicePerformanceDTO {

    private Long serviceId;
    private String serviceName;
    private long totalChecks;
    private double averageResponseTimeMs;
    private long minimumResponseTimeMs;
    private long maximumResponseTimeMs;
    private long slowChecks;
}
