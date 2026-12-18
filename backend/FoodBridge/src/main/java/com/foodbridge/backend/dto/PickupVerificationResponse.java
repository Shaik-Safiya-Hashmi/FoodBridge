package com.foodbridge.backend.dto;

import java.time.LocalDateTime;

import com.foodbridge.backend.entity.Pickup;

public class PickupVerificationResponse {

    private Long pickupId;

    private boolean donorVerified;
    private LocalDateTime donorVerifiedAt;

    private boolean recipientVerified;
    private LocalDateTime recipientVerifiedAt;

    private boolean fullyVerified;

    public PickupVerificationResponse(Pickup pickup) {

        this.pickupId = pickup.getId();

        this.donorVerified = pickup.isDonorVerified();
        this.donorVerifiedAt = pickup.getDonorVerifiedAt();

        this.recipientVerified = pickup.isRecipientVerified();
        this.recipientVerifiedAt = pickup.getRecipientVerifiedAt();

        this.fullyVerified =
                donorVerified && recipientVerified;
    }

    public Long getPickupId() {
        return pickupId;
    }

    public boolean isDonorVerified() {
        return donorVerified;
    }

    public LocalDateTime getDonorVerifiedAt() {
        return donorVerifiedAt;
    }

    public boolean isRecipientVerified() {
        return recipientVerified;
    }

    public LocalDateTime getRecipientVerifiedAt() {
        return recipientVerifiedAt;
    }

    public boolean isFullyVerified() {
        return fullyVerified;
    }
}
