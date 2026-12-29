
package com.traceops.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.traceops.entity.MonitoredService;

public interface ServiceRepository extends JpaRepository<MonitoredService, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM MonitoredService s WHERE s.id = :serviceId")
    Optional<MonitoredService> findByIdForUpdate(
            @Param("serviceId") Long serviceId);
}
