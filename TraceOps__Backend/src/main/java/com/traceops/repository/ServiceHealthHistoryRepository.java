
package com.traceops.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.traceops.entity.ServiceHealthHistory;

public interface ServiceHealthHistoryRepository
        extends JpaRepository<ServiceHealthHistory, Long> {

    // Delete health records older than the given date
    void deleteByCheckedAtBefore(LocalDateTime dateTime);
    
    List<ServiceHealthHistory> findByMonitoredServiceIdOrderByCheckedAtDesc(Long serviceId);
    
    Page<ServiceHealthHistory> findByMonitoredServiceIdOrderByCheckedAtDesc(
            Long serviceId, Pageable pageable);
}
