package com.traceops.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.traceops.entity.MonitoredService;

public interface ServiceRepository
        extends JpaRepository<MonitoredService, Long> {

}
