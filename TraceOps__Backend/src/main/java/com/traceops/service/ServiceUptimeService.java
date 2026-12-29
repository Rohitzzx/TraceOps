
package com.traceops.service;

import com.traceops.dto.ServiceUptimeDTO;

public interface ServiceUptimeService {

    ServiceUptimeDTO getServiceUptime(Long serviceId, int hours);
}
