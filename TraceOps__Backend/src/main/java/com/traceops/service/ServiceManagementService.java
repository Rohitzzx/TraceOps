package com.traceops.service;

import java.util.List;
import com.traceops.entity.MonitoredService;

public interface ServiceManagementService {

    MonitoredService registerService(MonitoredService service);

    List<MonitoredService> getAllServices();
}