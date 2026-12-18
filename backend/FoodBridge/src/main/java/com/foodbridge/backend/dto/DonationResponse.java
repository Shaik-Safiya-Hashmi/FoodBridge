
package com.foodbridge.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.foodbridge.backend.entity.Donation;

public class DonationResponse {

    private Long id;
    private String foodName;
    private String description;
    private Double quantity;
    private String quantityUnit;
    private String pickupAddress;
    private LocalDate expiryDate;
    private String status;
    private Long donorId;
    private LocalDateTime createdAt;

    public DonationResponse(Donation donation) {
        this.id = donation.getId();
        this.foodName = donation.getFoodName();
        this.description = donation.getDescription();
        this.quantity = donation.getQuantity();
        this.quantityUnit = donation.getQuantityUnit();
        this.pickupAddress = donation.getPickupAddress();
        this.expiryDate = donation.getExpiryDate();
        this.status = donation.getStatus().name();
        this.donorId = donation.getDonor().getId();
        this.createdAt = donation.getCreatedAt();
    }

    public Long getId() { return id; }
    public String getFoodName() { return foodName; }
    public String getDescription() { return description; }
    public Double getQuantity() { return quantity; }
    public String getQuantityUnit() { return quantityUnit; }
    public String getPickupAddress() { return pickupAddress; }
    public LocalDate getExpiryDate() { return expiryDate; }
    public String getStatus() { return status; }
    public Long getDonorId() { return donorId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}

