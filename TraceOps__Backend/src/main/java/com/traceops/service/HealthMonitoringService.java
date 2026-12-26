package com.traceops.service;

import java.util.List;

import org.springframework.data.domain.Page;

import com.traceops.entity.ServiceHealthHistory;

public interface HealthMonitoringService {

    void monitorServices();
    Page<ServiceHealthHistory> getHealthHistory(Long serviceId, int page, int size);
	
    
}