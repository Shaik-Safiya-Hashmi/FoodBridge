package com.foodbridge.backend.dto;

public class OverallImpactResponse {

    private long totalDonations;
    private Double totalFoodRedistributed;
    private long totalOrganizations;

    public OverallImpactResponse(
            long totalDonations,
            Double totalFoodRedistributed,
            long totalOrganizations) {

        this.totalDonations = totalDonations;
        this.totalFoodRedistributed = totalFoodRedistributed;
        this.totalOrganizations = totalOrganizations;
    }

    public long getTotalDonations() {
        return totalDonations;
    }

    public Double getTotalFoodRedistributed() {
        return totalFoodRedistributed;
    }

    public long getTotalOrganizations() {
        return totalOrganizations;
    }
}