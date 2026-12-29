
package com.traceops.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.traceops.entity.ServiceHealthHistory;

public interface ServiceHealthHistoryRepository extends JpaRepository<ServiceHealthHistory, Long> {

	// Paginated health history
	Page<ServiceHealthHistory> findByMonitoredServiceIdOrderByCheckedAtDesc(Long serviceId, Pageable pageable);

	// Non-paginated health history
	List<ServiceHealthHistory> findByMonitoredServiceIdOrderByCheckedAtDesc(Long serviceId);

	// Delete old health history
	void deleteByCheckedAtBefore(LocalDateTime expiryDate);

	// Total health checks
	@Query("""
			SELECT COUNT(h)
			FROM ServiceHealthHistory h
			WHERE h.monitoredService.id = :serviceId
			AND h.checkedAt >= :startDate
			""")
	long countTotalChecks(@Param("serviceId") Long serviceId, @Param("startDate") LocalDateTime startDate);

	// Successful health checks
	@Query("""
			SELECT COUNT(h)
			FROM ServiceHealthHistory h
			WHERE h.monitoredService.id = :serviceId
			AND h.checkedAt >= :startDate
			AND h.status = 'UP'
			""")
	long countSuccessfulChecks(@Param("serviceId") Long serviceId, @Param("startDate") LocalDateTime startDate);

	// Average response time
	@Query("""
			SELECT AVG(h.responseTimeMs)
			FROM ServiceHealthHistory h
			WHERE h.monitoredService.id = :serviceId
			AND h.checkedAt >= :startDate
			AND h.status = 'UP'
			""")
	Double getAverageResponseTime(@Param("serviceId") Long serviceId, @Param("startDate") LocalDateTime startDate);

	@Query("""
			SELECT MIN(h.responseTimeMs)
			FROM ServiceHealthHistory h
			WHERE h.monitoredService.id = :serviceId
			AND h.checkedAt >= :startDate
			AND h.status = 'UP'
			""")
	Long getMinimumResponseTime(@Param("serviceId") Long serviceId, @Param("startDate") LocalDateTime startDate);

	@Query("""
			SELECT MAX(h.responseTimeMs)
			FROM ServiceHealthHistory h
			WHERE h.monitoredService.id = :serviceId
			AND h.checkedAt >= :startDate
			AND h.status = 'UP'
			""")
	Long getMaximumResponseTime(@Param("serviceId") Long serviceId, @Param("startDate") LocalDateTime startDate);

	@Query("""
			SELECT COUNT(h)
			FROM ServiceHealthHistory h
			WHERE h.monitoredService.id = :serviceId
			AND h.checkedAt >= :startDate
			AND h.status = 'UP'
			AND h.responseTimeMs > :threshold
			""")
	long countSlowChecks(@Param("serviceId") Long serviceId, @Param("startDate") LocalDateTime startDate,
			@Param("threshold") Long threshold);
	
	@Query("""
		    SELECT COUNT(h)
		    FROM ServiceHealthHistory h
		    WHERE UPPER(h.status) = UPPER(:status)
		    AND h.monitoredService.monitoringEnabled = true
		""")
		long countByStatusForEnabledServices(@Param("status") String status);

		@Query("""
		    SELECT COUNT(h)
		    FROM ServiceHealthHistory h
		    WHERE h.monitoredService.monitoringEnabled = true
		""")
		long countForEnabledServices();
	

List<ServiceHealthHistory>
findByMonitoredServiceIdAndCheckedAtAfterOrderByCheckedAtAsc(
        Long serviceId, LocalDateTime startDate);

void deleteByMonitoredServiceId(Long serviceId);


}
