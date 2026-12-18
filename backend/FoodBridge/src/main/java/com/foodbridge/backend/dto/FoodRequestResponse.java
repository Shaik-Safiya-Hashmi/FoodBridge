
package com.foodbridge.backend.dto;

import java.time.LocalDateTime;

import com.foodbridge.backend.entity.FoodRequest;

public class FoodRequestResponse {

    private Long id;
    private Long donationId;
    private String foodName;
    private Long requesterId;
    private String requesterName;
    private Double requestedQuantity;
    private String message;
    private String status;
    private LocalDateTime createdAt;

    public FoodRequestResponse(FoodRequest request) {
        this.id = request.getId();
        this.donationId = request.getDonation().getId();
        this.foodName = request.getDonation().getFoodName();
        this.requesterId = request.getRequester().getId();
        this.requesterName = request.getRequester().getName();
        this.requestedQuantity = request.getRequestedQuantity();
        this.message = request.getMessage();
        this.status = request.getStatus().name();
        this.createdAt = request.getCreatedAt();
    }

    public Long getId() { return id; }
    public Long getDonationId() { return donationId; }
    public String getFoodName() { return foodName; }
    public Long getRequesterId() { return requesterId; }
    public String getRequesterName() { return requesterName; }
    public Double getRequestedQuantity() { return requestedQuantity; }
    public String getMessage() { return message; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}

