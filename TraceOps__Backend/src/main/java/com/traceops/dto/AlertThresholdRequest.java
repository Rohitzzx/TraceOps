
package com.traceops.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AlertThresholdRequest {

    @NotNull
    @Min(100)
    @Max(60000)
    private Long responseTimeThresholdMs;
}
