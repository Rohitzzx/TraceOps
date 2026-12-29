
package com.traceops.service;

import java.util.List;
import com.traceops.entity.MonitoredService;

public interface ServiceManagementService {

    MonitoredService registerService(MonitoredService service);

    List<MonitoredService> getAllServices();

    MonitoredService updateService(Long serviceId, MonitoredService updatedService);

    void deleteService(Long serviceId);
    
    void pauseMonitoring(Long serviceId);

    void resumeMonitoring(Long serviceId);
}
