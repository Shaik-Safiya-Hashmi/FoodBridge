package com.foodbridge.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class ReservationCreateRequest {

    @NotNull(message = "Requested quantity is required")
    @Positive(message = "Requested quantity must be positive")
    private Double requestedQuantity;

    @Size(max = 500, message = "Message cannot exceed 500 characters")
    private String message;

    public Double getRequestedQuantity() {
        return requestedQuantity;
    }

    public void setRequestedQuantity(Double requestedQuantity) {
        this.requestedQuantity = requestedQuantity;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}