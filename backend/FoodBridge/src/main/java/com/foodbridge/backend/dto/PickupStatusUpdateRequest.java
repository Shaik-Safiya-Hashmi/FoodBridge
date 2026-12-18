
package com.foodbridge.backend.dto;

import com.foodbridge.backend.entity.PickupStatus;

import jakarta.validation.constraints.NotNull;

public class PickupStatusUpdateRequest {

    @NotNull
    private PickupStatus status;

    public PickupStatus getStatus() {
        return status;
    }

    public void setStatus(PickupStatus status) {
        this.status = status;
    }
}

