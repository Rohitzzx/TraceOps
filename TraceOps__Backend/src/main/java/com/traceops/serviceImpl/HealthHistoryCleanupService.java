package com.traceops.serviceImpl;

import java.time.LocalDateTime;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.traceops.repository.ServiceHealthHistoryRepository;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class HealthHistoryCleanupService {

    private final ServiceHealthHistoryRepository historyRepository;

    public HealthHistoryCleanupService(
            ServiceHealthHistoryRepository historyRepository) {
        this.historyRepository = historyRepository;
    }

    // Run cleanup every day at midnight
    @Scheduled(cron = "0 0 0 * * *")
    public void deleteOldHistory() {

        LocalDateTime expiryDate = LocalDateTime.now().minusDays(7);

        historyRepository.deleteByCheckedAtBefore(expiryDate);

        log.info("Deleted health history older than 7 days");
    }
}
