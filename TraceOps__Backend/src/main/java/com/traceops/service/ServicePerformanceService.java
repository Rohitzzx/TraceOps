
package com.traceops.service;

import com.traceops.dto.ServicePerformanceDTO;

public interface ServicePerformanceService {

    ServicePerformanceDTO getPerformance(Long serviceId, int hours);
}
