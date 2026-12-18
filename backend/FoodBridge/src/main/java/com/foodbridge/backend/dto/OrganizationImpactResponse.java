package com.foodbridge.backend.dto;

public class OrganizationImpactResponse {

    private long totalOrganizations;

    public OrganizationImpactResponse(long totalOrganizations) {
        this.totalOrganizations = totalOrganizations;
    }

    public long getTotalOrganizations() {
        return totalOrganizations;
    }

    public void setTotalOrganizations(long totalOrganizations) {
        this.totalOrganizations = totalOrganizations;
    }
}
