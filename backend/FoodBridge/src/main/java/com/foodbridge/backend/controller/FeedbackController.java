package com.foodbridge.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.foodbridge.backend.dto.FeedbackRequest;
import com.foodbridge.backend.dto.FeedbackResponse;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.repository.UserRepository;
import com.foodbridge.backend.service.FeedbackService;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;
    private final UserRepository userRepository;

    public FeedbackController(
            FeedbackService feedbackService,
            UserRepository userRepository) {
        this.feedbackService = feedbackService;
        this.userRepository = userRepository;
    }

    // Submit feedback
    @PostMapping
    public ResponseEntity<FeedbackResponse> submitFeedback(
            @RequestBody FeedbackRequest request,
            Authentication authentication) {

        User currentUser = getCurrentUser(authentication);

        return ResponseEntity.ok(
                feedbackService.submitFeedback(request, currentUser));
    }

    // View my feedback
    @GetMapping("/my")
    public ResponseEntity<List<FeedbackResponse>> getMyFeedback(
            Authentication authentication) {

        User currentUser = getCurrentUser(authentication);

        return ResponseEntity.ok(
                feedbackService.getMyFeedback(currentUser));
    }

    // View feedback for a pickup
    @GetMapping("/pickup/{pickupId}")
    public ResponseEntity<List<FeedbackResponse>> getFeedbackByPickup(
            @PathVariable Long pickupId,
            Authentication authentication) {

        User currentUser = getCurrentUser(authentication);

        return ResponseEntity.ok(
                feedbackService.getFeedbackByPickup(pickupId, currentUser));
    }

    private User getCurrentUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }
}