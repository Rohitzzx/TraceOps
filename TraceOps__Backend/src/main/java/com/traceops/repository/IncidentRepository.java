
package com.traceops.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.traceops.entity.Incident;

public interface IncidentRepository extends JpaRepository<Incident, Long> {

    List<Incident> findByMonitoredServiceIdAndStatus(
            Long serviceId, String status);

    List<Incident> findByMonitoredServiceIdAndStatusAndTitle(
            Long serviceId, String status, String title);

    List<Incident> findByStatus(String status);

    List<Incident> findByMonitoredServiceId(Long serviceId);

    Page<Incident> findAll(Pageable pageable);

    void deleteByMonitoredServiceId(Long serviceId);
}
