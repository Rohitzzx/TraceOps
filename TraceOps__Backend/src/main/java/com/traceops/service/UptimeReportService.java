
package com.traceops.service;

import com.traceops.dto.UptimeReportDTO;

public interface UptimeReportService {

    UptimeReportDTO getUptimeReport(Long serviceId, String period);

}
