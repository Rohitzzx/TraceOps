
package com.traceops.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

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

    @NotBlank(message = "Service name is required")
    private String name;

    @NotBlank(message = "Service URL is required")
    @Pattern(
        regexp = "^https?://.+",
        message = "URL must start with http:// or https://"
    )
    private String url;

    @NotBlank(message = "Health endpoint is required")
    private String healthEndpoint;

    @NotBlank(message = "Environment is required")
    private String environment;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime lastCheckedAt;

    private Long responseTimeMs;

    @NotNull(message = "Response time threshold is required")
    @Min(value = 1, message = "Response time threshold must be greater than zero")
    @Column(nullable = false)
    private Long responseTimeThresholdMs = 1000L;

    @Column(nullable = false)
    private Boolean monitoringEnabled = true;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();

        if (monitoringEnabled == null) {
            monitoringEnabled = true;
        }

        if (responseTimeThresholdMs == null) {
            responseTimeThresholdMs = 1000L;
        }
    }
}
