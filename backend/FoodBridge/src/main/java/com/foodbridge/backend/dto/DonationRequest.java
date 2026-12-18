
package com.foodbridge.backend.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.*;

public class DonationRequest {

    @NotBlank
    private String foodName;

    private String description;

    @NotNull
    @Positive
    private Double quantity;

    @NotBlank
    private String quantityUnit;

    @NotBlank
    private String pickupAddress;

    @NotNull
    @FutureOrPresent
    private LocalDate expiryDate;

    public String getFoodName() {
        return foodName;
    }

    public void setFoodName(String foodName) {
        this.foodName = foodName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getQuantity() {
        return quantity;
    }

    public void setQuantity(Double quantity) {
        this.quantity = quantity;
    }

    public String getQuantityUnit() {
        return quantityUnit;
    }

    public void setQuantityUnit(String quantityUnit) {
        this.quantityUnit = quantityUnit;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }
}

