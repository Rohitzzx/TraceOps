
package com.traceops.dto;

public record DashboardSummaryResponse(
        long totalServices,
        long upServices,
        long downServices,
        long pausedServices,
        long openIncidents,
        double overallUptimePercentage
) {
}
