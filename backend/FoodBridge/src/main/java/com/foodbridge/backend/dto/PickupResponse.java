
package com.foodbridge.backend.dto;

import java.time.LocalDateTime;
import com.foodbridge.backend.entity.Pickup;

public class PickupResponse {

    private Long id;
    private Long foodRequestId;
    private Long donationId;

    private String foodName;
    private String description;
    private Double quantity;
    private String quantityUnit;

    private Long requesterId;
    private String requesterName;
    private String dropOffAddress;

    private Long donorId;
    private String donorName;

    private Long volunteerId;
    private String volunteerName;

    private String pickupAddress;
    private LocalDateTime scheduledAt;
    private LocalDateTime createdAt;
    private LocalDateTime pickedUpAt;
    private LocalDateTime deliveredAt;
    private String status;

    public PickupResponse(Pickup pickup) {
        this.id = pickup.getId();
        this.foodRequestId = pickup.getFoodRequest().getId();

        var request = pickup.getFoodRequest();
        var donation = request.getDonation();
        var requester = request.getRequester();
        var donor = donation.getDonor();
        var volunteer = pickup.getVolunteer();

        this.donationId = donation.getId();
        this.foodName = donation.getFoodName();
        this.description = donation.getDescription();
        this.quantity = donation.getQuantity();
        this.quantityUnit = donation.getQuantityUnit();

        this.requesterId = requester.getId();
        this.requesterName = requester.getName();
        this.dropOffAddress = requester.getAddress();

        this.donorId = donor.getId();
        this.donorName = donor.getName();

        if (volunteer != null) {
            this.volunteerId = volunteer.getId();
            this.volunteerName = volunteer.getName();
        }

        this.pickupAddress = pickup.getPickupAddress();
        this.scheduledAt = pickup.getScheduledAt();
        this.createdAt = pickup.getCreatedAt();
        this.pickedUpAt = pickup.getPickedUpAt();
        this.deliveredAt = pickup.getDeliveredAt();
        this.status = pickup.getStatus().name();
    }

    public Long getId() { return id; }
    public Long getFoodRequestId() { return foodRequestId; }
    public Long getDonationId() { return donationId; }
    public String getFoodName() { return foodName; }
    public String getDescription() { return description; }
    public Double getQuantity() { return quantity; }
    public String getQuantityUnit() { return quantityUnit; }
    public Long getRequesterId() { return requesterId; }
    public String getRequesterName() { return requesterName; }
    public String getDropOffAddress() { return dropOffAddress; }
    public Long getDonorId() { return donorId; }
    public String getDonorName() { return donorName; }
    public Long getVolunteerId() { return volunteerId; }
    public String getVolunteerName() { return volunteerName; }
    public String getPickupAddress() { return pickupAddress; }
    public LocalDateTime getScheduledAt() { return scheduledAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getPickedUpAt() { return pickedUpAt; }
    public LocalDateTime getDeliveredAt() { return deliveredAt; }
    public String getStatus() { return status; }
}
