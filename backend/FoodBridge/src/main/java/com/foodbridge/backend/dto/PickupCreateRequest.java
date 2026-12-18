
package com.foodbridge.backend.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

public class PickupCreateRequest {

    @NotNull
    private Long foodRequestId;

    @NotNull
    @Future
    private LocalDateTime scheduledAt;

    public Long getFoodRequestId() {
        return foodRequestId;
    }

    public void setFoodRequestId(Long foodRequestId) {
        this.foodRequestId = foodRequestId;
    }

    public LocalDateTime getScheduledAt() {
        return scheduledAt;
    }

    public void setScheduledAt(LocalDateTime scheduledAt) {
        this.scheduledAt = scheduledAt;
    }
}
