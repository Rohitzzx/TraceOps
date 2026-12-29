
package com.traceops.service;

import java.util.List;

import com.traceops.dto.PerformanceTrendDTO;

public interface PerformanceTrendService {

    List<PerformanceTrendDTO> getPerformanceTrends(
            Long serviceId, int hours);
}
