package com.foodbridge.backend.controller;

import org.springframework.web.bind.annotation.*;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import com.foodbridge.backend.dto.DonationRequest;
import com.foodbridge.backend.dto.DonationResponse;
import com.foodbridge.backend.dto.FoodRequestResponse;
import com.foodbridge.backend.dto.ReservationCreateRequest;
import com.foodbridge.backend.entity.Donation;
import com.foodbridge.backend.entity.FoodRequest;
import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.service.DonationService;
import com.foodbridge.backend.service.FoodRequestService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class ListingController {

    private final DonationService donationService;
    private final FoodRequestService foodRequestService;

    public ListingController(
            DonationService donationService,
            FoodRequestService foodRequestService) {

        this.donationService = donationService;
        this.foodRequestService = foodRequestService;
    }
    @GetMapping("/listings")
    public ResponseEntity<List<DonationResponse>> getListings() {
        return ResponseEntity.ok(
                toDonationResponses(
                        donationService.getAllAvailableDonations()
                )
        );
    }
    @GetMapping("/listings/search")
    public ResponseEntity<List<DonationResponse>> searchListings(
            @RequestParam String keyword) {
        return ResponseEntity.ok(
                toDonationResponses(
                        donationService.searchDonations(keyword)
                )
        );
    }
    @GetMapping("/listings/{id}")
    public ResponseEntity<DonationResponse> getListingById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                new DonationResponse(
                        donationService.getDonationById(id)
                )
        );
    }
    @PutMapping("/listings/{id}")
    public ResponseEntity<?> updateListing(
            @PathVariable Long id,
            @Valid @RequestBody DonationRequest request,
            @AuthenticationPrincipal User donor) {

        if (donor.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can update food listings"
            );
        }

        Donation updated = donationService.updateDonation(
                id, request, donor
        );

        return ResponseEntity.ok(new DonationResponse(updated));
    }
    @PatchMapping("/listings/{id}/cancel")
    public ResponseEntity<?> cancelListing(
            @PathVariable Long id,
            @AuthenticationPrincipal User donor) {

        if (donor.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can cancel food listings"
            );
        }

        Donation cancelled = donationService.cancelDonation(id, donor);

        return ResponseEntity.ok(
                new DonationResponse(cancelled)
        );
    }
    @GetMapping("/listings/{id}/reservations")
    public ResponseEntity<List<FoodRequestResponse>> getReservations(
            @PathVariable Long id,
            @AuthenticationPrincipal User donor) {

        if (donor.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can view reservations"
            );
        }

        return ResponseEntity.ok(
                foodRequestService.getRequestsForDonation(id, donor)
        );
    }
    @PostMapping("/listings")
    public ResponseEntity<DonationResponse> createListing(
            @Valid @RequestBody DonationRequest request,
            @AuthenticationPrincipal User donor) {

        if (donor.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can create listings"
            );
        }

        Donation donation = donationService.createDonation(request, donor);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new DonationResponse(donation));
    }
    @GetMapping("/listings/my")
    public ResponseEntity<?> getMyListings(
            @AuthenticationPrincipal User donor) {

        if (donor.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can view their listings"
            );
        }

        return ResponseEntity.ok(
                donationService.getDonationsByDonor(donor)
                        .stream()
                        .map(DonationResponse::new)
                        .toList()
        );
    }
    @PostMapping("/listings/{id}/reservations")
    public ResponseEntity<FoodRequestResponse> createReservation(
            @PathVariable Long id,
            @Valid @RequestBody ReservationCreateRequest request,
            @AuthenticationPrincipal User requester) {

        FoodRequest reservation = foodRequestService.createReservation(
                id, request, requester
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new FoodRequestResponse(reservation));
    }
    private List<DonationResponse> toDonationResponses(
            List<Donation> donations) {

        return donations.stream()
                .map(DonationResponse::new)
                .toList();
    }
}
