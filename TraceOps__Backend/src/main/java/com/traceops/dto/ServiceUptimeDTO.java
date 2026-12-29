
package com.traceops.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ServiceUptimeDTO {

    private Long serviceId;
    private String serviceName;
    private long totalChecks;
    private long successfulChecks;
    private long failedChecks;
    private double uptimePercentage;
    private double averageResponseTimeMs;
}
