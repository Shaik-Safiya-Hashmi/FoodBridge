
package com.foodbridge.backend.dto;

import java.time.LocalDateTime;

public class CertificateResponse {

    private Long id;
    private String volunteerName;
    private String certificateType;
    private String certificateNumber;
    private Long pickupId;
    private Integer totalDeliveries;
    private Double totalFoodDelivered;
    private LocalDateTime issuedAt;

    public CertificateResponse(
            Long id,
            String volunteerName,
            String certificateType,
            String certificateNumber,
            Long pickupId,
            Integer totalDeliveries,
            Double totalFoodDelivered,
            LocalDateTime issuedAt) {

        this.id = id;
        this.volunteerName = volunteerName;
        this.certificateType = certificateType;
        this.certificateNumber = certificateNumber;
        this.pickupId = pickupId;
        this.totalDeliveries = totalDeliveries;
        this.totalFoodDelivered = totalFoodDelivered;
        this.issuedAt = issuedAt;
    }

    public Long getId() { return id; }
    public String getVolunteerName() { return volunteerName; }
    public String getCertificateType() { return certificateType; }
    public String getCertificateNumber() { return certificateNumber; }
    public Long getPickupId() { return pickupId; }
    public Integer getTotalDeliveries() { return totalDeliveries; }
    public Double getTotalFoodDelivered() { return totalFoodDelivered; }
    public LocalDateTime getIssuedAt() { return issuedAt; }
}
