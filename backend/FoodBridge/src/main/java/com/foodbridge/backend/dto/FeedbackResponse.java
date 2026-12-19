package com.foodbridge.backend.dto;

import java.time.LocalDateTime;
import com.foodbridge.backend.entity.Feedback;

public class FeedbackResponse {

    private Long id;
    private Long pickupId;
    private Long userId;
    private String username;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;

    public FeedbackResponse(Feedback feedback) {
        this.id = feedback.getId();
        this.pickupId = feedback.getPickup().getId();
        this.userId = feedback.getUser().getId();
        this.username = feedback.getUser().getName();
        this.rating = feedback.getRating();
        this.comment = feedback.getComment();
        this.createdAt = feedback.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public Long getPickupId() {
        return pickupId;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public Integer getRating() {
        return rating;
    }

    public String getComment() {
        return comment;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}