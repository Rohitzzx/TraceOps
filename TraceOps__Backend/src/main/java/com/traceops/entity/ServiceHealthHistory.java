
package com.traceops.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "service_health_history")
@Getter
@Setter
@NoArgsConstructor
public class ServiceHealthHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String status;

    private Long responseTimeMs;

    @Column(length = 1000)
    private String errorMessage;

    private LocalDateTime checkedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id", nullable = false)
    private MonitoredService monitoredService;

    @PrePersist
    public void onCreate() {
        checkedAt = LocalDateTime.now();
    }
}
