
package com.traceops.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UptimeReportDTO {

    private Long serviceId;

    private String serviceName;

    private String period;

    private long totalChecks;

    private long successfulChecks;

    private long failedChecks;

    private double uptimePercentage;

    private Double averageResponseTime;

    private Long minimumResponseTime;

    private Long maximumResponseTime;

    private long slowChecks;
}
