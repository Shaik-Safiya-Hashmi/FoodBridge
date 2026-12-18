
package com.foodbridge.backend.dto;

import com.foodbridge.backend.entity.FoodRequestStatus;
import jakarta.validation.constraints.NotNull;

public class FoodRequestStatusUpdateRequest {

    @NotNull
    private FoodRequestStatus status;

    public FoodRequestStatus getStatus() {
        return status;
    }

    public void setStatus(FoodRequestStatus status) {
        this.status = status;
    }
}

