
package com.foodbridge.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.foodbridge.backend.dto.FoodRequestCreateRequest;
import com.foodbridge.backend.dto.FoodRequestResponse;
import com.foodbridge.backend.dto.ReservationCreateRequest;
import com.foodbridge.backend.entity.*;
import com.foodbridge.backend.repository.DonationRepository;
import com.foodbridge.backend.repository.FoodRequestRepository;
import com.foodbridge.backend.repository.NotificationRepository;

@Service
public class FoodRequestService {

    private final FoodRequestRepository foodRequestRepository;
    private final DonationRepository donationRepository;
    private final NotificationRepository notificationRepository;

    public FoodRequestService(
            FoodRequestRepository foodRequestRepository,
            DonationRepository donationRepository,
            NotificationRepository notificationRepository) {

        this.foodRequestRepository = foodRequestRepository;
        this.donationRepository = donationRepository;
        this.notificationRepository = notificationRepository;
    }

    // Create a food request and notify donor
    @Transactional
    public FoodRequest createRequest(
            FoodRequestCreateRequest request, User requester) {

        if (requester.getRole() != Role.RECIPIENT_ORGANIZATION) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only recipient organizations can request food");
        }

        Donation donation = donationRepository
                .findById(request.getDonationId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Donation not found"));

        if (donation.getStatus() != DonationStatus.AVAILABLE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This donation is not available");
        }

        if (request.getRequestedQuantity() > donation.getQuantity()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Requested quantity exceeds available quantity");
        }

        if (donation.getDonor().getId().equals(requester.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot request your own donation");
        }

        FoodRequest foodRequest = new FoodRequest();
        foodRequest.setDonation(donation);
        foodRequest.setRequester(requester);
        foodRequest.setRequestedQuantity(request.getRequestedQuantity());
        foodRequest.setMessage(request.getMessage());
        foodRequest.setStatus(FoodRequestStatus.PENDING);

        FoodRequest savedRequest = foodRequestRepository.save(foodRequest);

        createNotification(
                donation.getDonor(),
                "New food request received from " + requester.getName(),
                "FOOD_REQUEST",
                savedRequest.getId()
        );

        return savedRequest;
    }

    public List<FoodRequest> getMyRequests(User requester) {
        return foodRequestRepository.findByRequester(requester);
    }

    public List<FoodRequest> getRequestsForMyDonations(User donor) {
        return foodRequestRepository.findByDonationDonor(donor);
    }

    // Approve/reject request and notify organization
    @Transactional
    public FoodRequest updateRequestStatus(
            Long requestId, FoodRequestStatus status, User donor) {

        FoodRequest foodRequest = foodRequestRepository
                .findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food request not found"));

        if (!foodRequest.getDonation().getDonor().getId()
                .equals(donor.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot update this request");
        }

        if (foodRequest.getStatus() != FoodRequestStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending requests can be updated");
        }

        if (status != FoodRequestStatus.APPROVED
                && status != FoodRequestStatus.REJECTED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid request status");
        }

        if (status == FoodRequestStatus.APPROVED) {

            Donation donation = foodRequest.getDonation();

            if (donation.getStatus() != DonationStatus.AVAILABLE) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Donation is no longer available");
            }

            if (foodRequest.getRequestedQuantity() > donation.getQuantity()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Requested quantity is no longer available");
            }

            donation.setQuantity(
                    donation.getQuantity() - foodRequest.getRequestedQuantity()
            );

            if (donation.getQuantity() == 0) {
                donation.setStatus(DonationStatus.APPROVED);
            }

            foodRequest.setStatus(FoodRequestStatus.APPROVED);

        } else {
            foodRequest.setStatus(FoodRequestStatus.REJECTED);
        }

        FoodRequest savedRequest = foodRequestRepository.save(foodRequest);

        createNotification(
                foodRequest.getRequester(),
                "Your food request for "
                        + foodRequest.getDonation().getFoodName()
                        + " has been " + status.name().toLowerCase(),
                "REQUEST_" + status.name(),
                savedRequest.getId()
        );

        return savedRequest;
    }

    public List<FoodRequestResponse> getRequestsForDonation(
            Long donationId, User donor) {

        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException(
                        "Donation not found"));

        if (!donation.getDonor().getId().equals(donor.getId())) {
            throw new RuntimeException(
                    "You can only view reservations for your own donations");
        }

        return foodRequestRepository.findByDonation(donation)
                .stream()
                .map(FoodRequestResponse::new)
                .toList();
    }

    public FoodRequest createReservation(
            Long listingId,
            ReservationCreateRequest request,
            User requester) {

        FoodRequestCreateRequest foodRequestRequest =
                new FoodRequestCreateRequest();

        foodRequestRequest.setDonationId(listingId);
        foodRequestRequest.setRequestedQuantity(
                request.getRequestedQuantity());
        foodRequestRequest.setMessage(request.getMessage());

        return createRequest(foodRequestRequest, requester);
    }

    public List<FoodRequestResponse> getMyReservations(User requester) {
        return foodRequestRepository.findByRequester(requester)
                .stream()
                .map(FoodRequestResponse::new)
                .toList();
    }

    public FoodRequestResponse getReservationById(
            Long requestId, User requester) {

        FoodRequest reservation = foodRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Reservation not found"));

        if (!reservation.getRequester().getId().equals(requester.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only view your own reservations");
        }

        return new FoodRequestResponse(reservation);
    }

    public FoodRequest cancelReservation(Long requestId, User requester) {

        FoodRequest reservation = foodRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Reservation not found"));

        if (!reservation.getRequester().getId().equals(requester.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only cancel your own reservations");
        }

        if (reservation.getStatus() != FoodRequestStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending reservations can be cancelled");
        }

        reservation.setStatus(FoodRequestStatus.CANCELLED);

        return foodRequestRepository.save(reservation);
    }

    // Helper method to create notifications
    private void createNotification(
            User user,
            String message,
            String type,
            Long relatedEntityId) {

        Notification notification = new Notification();

        notification.setUser(user);
        notification.setMessage(message);
        notification.setType(type);
        notification.setRelatedEntityId(relatedEntityId);
        notification.setRead(false);

        notificationRepository.save(notification);
    }
}
