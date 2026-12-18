package com.foodbridge.backend.dto;

public class ReportResponse {

    private long totalDonations;

    public ReportResponse(long totalDonations) {
        this.totalDonations = totalDonations;
    }

    public long getTotalDonations() {
        return totalDonations;
    }

    public void setTotalDonations(long totalDonations) {
        this.totalDonations = totalDonations;
    }
}
