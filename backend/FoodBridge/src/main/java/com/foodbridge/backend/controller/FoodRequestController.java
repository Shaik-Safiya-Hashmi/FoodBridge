
package com.foodbridge.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;

import com.foodbridge.backend.dto.*;
import com.foodbridge.backend.entity.*;
import com.foodbridge.backend.service.FoodRequestService;

@RestController
@RequestMapping("/api")
public class FoodRequestController {

    private final FoodRequestService foodRequestService;

    public FoodRequestController(FoodRequestService foodRequestService) {
        this.foodRequestService = foodRequestService;
    }

    // Organization creates a food request
    @PostMapping("/food-requests")
    public ResponseEntity<FoodRequestResponse> createRequest(
            @Valid @RequestBody FoodRequestCreateRequest request,
            @AuthenticationPrincipal User user) {

        FoodRequest foodRequest =
                foodRequestService.createRequest(request, user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new FoodRequestResponse(foodRequest));
    }

    // Organization views its own requests
    @GetMapping("/food-requests/my")
    public ResponseEntity<List<FoodRequestResponse>> getMyRequests(
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.RECIPIENT_ORGANIZATION) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only recipient organizations can view their requests"
            );
        }

        List<FoodRequestResponse> response =
                foodRequestService.getMyRequests(user)
                        .stream()
                        .map(FoodRequestResponse::new)
                        .toList();

        return ResponseEntity.ok(response);
    }

    // Donor views requests for their donations
    @GetMapping("/food-requests/for-my-donations")
    public ResponseEntity<List<FoodRequestResponse>> getRequestsForMyDonations(
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can view requests for their donations"
            );
        }

        List<FoodRequestResponse> response =
                foodRequestService.getRequestsForMyDonations(user)
                        .stream()
                        .map(FoodRequestResponse::new)
                        .toList();

        return ResponseEntity.ok(response);
    }

    // Donor approves or rejects a request
    @PatchMapping("/food-requests/{id}/status")
    public ResponseEntity<FoodRequestResponse> updateRequestStatus(
            @PathVariable Long id,
            @Valid @RequestBody FoodRequestStatusUpdateRequest request,
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can approve or reject requests"
            );
        }

        FoodRequest updated =
                foodRequestService.updateRequestStatus(
                        id, request.getStatus(), user);

        return ResponseEntity.ok(new FoodRequestResponse(updated));
    }

    // Organization views its reservations
    @GetMapping("/reservations/my")
    public ResponseEntity<List<FoodRequestResponse>> getMyReservations(
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.RECIPIENT_ORGANIZATION) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only recipient organizations can view reservations"
            );
        }

        return ResponseEntity.ok(
                foodRequestService.getMyReservations(user)
        );
    }
    @GetMapping("/reservations/{id}")
    public ResponseEntity<FoodRequestResponse> getReservationById(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.RECIPIENT_ORGANIZATION) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only recipient organizations can view reservations"
            );
        }

        return ResponseEntity.ok(
                foodRequestService.getReservationById(id, user)
        );
    }
    @PatchMapping("/reservations/{id}/cancel")
    public ResponseEntity<FoodRequestResponse> cancelReservation(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.RECIPIENT_ORGANIZATION) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only recipient organizations can cancel reservations"
            );
        }

        FoodRequest cancelled =
                foodRequestService.cancelReservation(id, user);

        return ResponseEntity.ok(new FoodRequestResponse(cancelled));
    }
}
