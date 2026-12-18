package com.foodbridge.backend.dto;

import java.time.LocalDateTime;
import com.foodbridge.backend.entity.Notification;

public class NotificationResponse {

    private Long id;
    private String message;
    private String type;
    private Long relatedEntityId;
    private boolean read;
    private LocalDateTime createdAt;

    public NotificationResponse(Notification notification) {
        this.id = notification.getId();
        this.message = notification.getMessage();
        this.type = notification.getType();
        this.relatedEntityId = notification.getRelatedEntityId();
        this.read = notification.isRead();
        this.createdAt = notification.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public String getMessage() {
        return message;
    }

    public String getType() {
        return type;
    }

    public Long getRelatedEntityId() {
        return relatedEntityId;
    }

    public boolean isRead() {
        return read;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}