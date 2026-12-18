
package com.foodbridge.backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "pickups")
public class Pickup {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "food_request_id", nullable = false, unique = true)
    private FoodRequest foodRequest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "volunteer_id")
    private User volunteer;

    @Column(nullable = false, length = 500)
    private String pickupAddress;

    private LocalDateTime scheduledAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PickupStatus status = PickupStatus.SCHEDULED;

    private LocalDateTime createdAt;

    private LocalDateTime pickedUpAt;

    private LocalDateTime deliveredAt;
    
    private boolean donorVerified = false;

    private LocalDateTime donorVerifiedAt;

    private boolean recipientVerified = false;

    private LocalDateTime recipientVerifiedAt;
    
    private String proofFileName;

    private String proofContentType;
    
    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] proofData;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Pickup() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public FoodRequest getFoodRequest() {
        return foodRequest;
    }

    public void setFoodRequest(FoodRequest foodRequest) {
        this.foodRequest = foodRequest;
    }

    public User getVolunteer() {
        return volunteer;
    }

    public void setVolunteer(User volunteer) {
        this.volunteer = volunteer;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public LocalDateTime getScheduledAt() {
        return scheduledAt;
    }

    public void setScheduledAt(LocalDateTime scheduledAt) {
        this.scheduledAt = scheduledAt;
    }

    public PickupStatus getStatus() {
        return status;
    }

    public void setStatus(PickupStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getPickedUpAt() {
        return pickedUpAt;
    }

    public void setPickedUpAt(LocalDateTime pickedUpAt) {
        this.pickedUpAt = pickedUpAt;
    }

    public LocalDateTime getDeliveredAt() {
        return deliveredAt;
    }

    public void setDeliveredAt(LocalDateTime deliveredAt) {
        this.deliveredAt = deliveredAt;
    }
    
    public boolean isDonorVerified() {
        return donorVerified;
    }

    public void setDonorVerified(boolean donorVerified) {
        this.donorVerified = donorVerified;
    }

    public LocalDateTime getDonorVerifiedAt() {
        return donorVerifiedAt;
    }

    public void setDonorVerifiedAt(LocalDateTime donorVerifiedAt) {
        this.donorVerifiedAt = donorVerifiedAt;
    }

    public boolean isRecipientVerified() {
        return recipientVerified;
    }

    public void setRecipientVerified(boolean recipientVerified) {
        this.recipientVerified = recipientVerified;
    }

    public LocalDateTime getRecipientVerifiedAt() {
        return recipientVerifiedAt;
    }

    public void setRecipientVerifiedAt(LocalDateTime recipientVerifiedAt) {
        this.recipientVerifiedAt = recipientVerifiedAt;
    }
    
    public String getProofFileName() {
        return proofFileName;
    }

    public void setProofFileName(String proofFileName) {
        this.proofFileName = proofFileName;
    }

    public String getProofContentType() {
        return proofContentType;
    }

    public void setProofContentType(String proofContentType) {
        this.proofContentType = proofContentType;
    }
    
    public byte[] getProofData() {
        return proofData;
    }

    public void setProofData(byte[] proofData) {
        this.proofData = proofData;
    }
}

