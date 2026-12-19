
package com.foodbridge.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.foodbridge.backend.dto.FeedbackRequest;
import com.foodbridge.backend.dto.FeedbackResponse;
import com.foodbridge.backend.entity.Feedback;
import com.foodbridge.backend.entity.Pickup;
import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.repository.FeedbackRepository;
import com.foodbridge.backend.repository.PickupRepository;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final PickupRepository pickupRepository;

    public FeedbackService(
            FeedbackRepository feedbackRepository,
            PickupRepository pickupRepository) {
        this.feedbackRepository = feedbackRepository;
        this.pickupRepository = pickupRepository;
    }

    // Submit feedback
    @Transactional
    public FeedbackResponse submitFeedback(
            FeedbackRequest request, User currentUser) {

        if (request.getPickupId() == null) {
            throw new RuntimeException("Pickup ID is required");
        }

        if (request.getRating() == null ||
                request.getRating() < 1 ||
                request.getRating() > 5) {
            throw new RuntimeException(
                    "Rating must be between 1 and 5");
        }

        if (currentUser.getRole() != Role.DONOR &&
                currentUser.getRole() != Role.RECIPIENT_ORGANIZATION) {
            throw new RuntimeException(
                    "Only donors and recipient organizations can submit feedback");
        }

        Pickup pickup = pickupRepository.findById(
                request.getPickupId())
                .orElseThrow(() ->
                        new RuntimeException("Pickup not found"));

        if (pickup.getStatus() !=
                com.foodbridge.backend.entity.PickupStatus.DELIVERED ||
                !pickup.isDonorVerified() ||
                !pickup.isRecipientVerified()) {
            throw new RuntimeException(
                    "Feedback is allowed only after delivery is fully verified");
        }

        boolean isDonor = currentUser.getRole() == Role.DONOR;

        boolean isAuthorized;

        if (isDonor) {
            isAuthorized = pickup.getFoodRequest()
                    .getDonation().getDonor().getId()
                    .equals(currentUser.getId());
        } else {
            isAuthorized = pickup.getFoodRequest()
                    .getRequester().getId()
                    .equals(currentUser.getId());
        }

        if (!isAuthorized) {
            throw new RuntimeException(
                    "You are not authorized to give feedback for this pickup");
        }

        if (feedbackRepository.existsByPickupAndUser(
                pickup, currentUser)) {
            throw new RuntimeException(
                    "You have already submitted feedback for this pickup");
        }

        Feedback feedback = new Feedback();
        feedback.setPickup(pickup);
        feedback.setUser(currentUser);
        feedback.setRating(request.getRating());
        feedback.setComment(request.getComment());

        Feedback saved = feedbackRepository.save(feedback);

        return new FeedbackResponse(saved);
    }

    // View my feedback
    @Transactional(readOnly = true)
    public List<FeedbackResponse> getMyFeedback(User currentUser) {

        return feedbackRepository.findByUser(currentUser)
                .stream()
                .map(FeedbackResponse::new)
                .toList();
    }

    // View feedback for a pickup
    @Transactional(readOnly = true)
    public List<FeedbackResponse> getFeedbackByPickup(
            Long pickupId, User currentUser) {

        Pickup pickup = pickupRepository.findById(pickupId)
                .orElseThrow(() ->
                        new RuntimeException("Pickup not found"));

        boolean isDonor = currentUser.getRole() == Role.DONOR &&
                pickup.getFoodRequest().getDonation()
                        .getDonor().getId().equals(currentUser.getId());

        boolean isRecipient =
                currentUser.getRole() == Role.RECIPIENT_ORGANIZATION &&
                pickup.getFoodRequest().getRequester()
                        .getId().equals(currentUser.getId());

        if (!isDonor && !isRecipient) {
            throw new RuntimeException(
                    "You are not authorized to view this feedback");
        }

        return feedbackRepository.findByPickup(pickup)
                .stream()
                .map(FeedbackResponse::new)
                .toList();
    }
}

