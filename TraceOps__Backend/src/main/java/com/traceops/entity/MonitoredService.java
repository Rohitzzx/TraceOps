
package com.traceops.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "monitored_services")
@Getter
@Setter
@NoArgsConstructor
public class MonitoredService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String url;

    private String healthEndpoint;

    private String environment;

    private String status;

    private LocalDateTime createdAt;
    
    private LocalDateTime lastCheckedAt;

    private Long responseTimeMs;

    @PrePersist                                    // @PrePersist automatically sets the registration date before the entity is first saved.
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
