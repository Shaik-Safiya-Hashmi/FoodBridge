package com.foodbridge.backend.dto;

public class FoodRedistributedResponse {

    private Double totalFoodRedistributed;

    public FoodRedistributedResponse(Double totalFoodRedistributed) {
        this.totalFoodRedistributed = totalFoodRedistributed;
    }

    public Double getTotalFoodRedistributed() {
        return totalFoodRedistributed;
    }

    public void setTotalFoodRedistributed(Double totalFoodRedistributed) {
        this.totalFoodRedistributed = totalFoodRedistributed;
    }
}