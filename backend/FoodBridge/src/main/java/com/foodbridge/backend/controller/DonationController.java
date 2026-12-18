
package com.foodbridge.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;

import com.foodbridge.backend.dto.DonationRequest;
import com.foodbridge.backend.dto.DonationResponse;
import com.foodbridge.backend.entity.Donation;
import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.service.DonationService;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @PostMapping
    public ResponseEntity<DonationResponse> createDonation(
            @Valid @RequestBody DonationRequest request,
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can post food donations"
            );
        }

        Donation donation = donationService.createDonation(request, user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new DonationResponse(donation));
    }

    @GetMapping("/available")
    public ResponseEntity<List<DonationResponse>> getAvailableDonations() {

        List<DonationResponse> donations = donationService
                .getAllAvailableDonations()
                .stream()
                .map(DonationResponse::new)
                .toList();

        return ResponseEntity.ok(donations);
    }

    @GetMapping("/my")
    public ResponseEntity<List<DonationResponse>> getMyDonations(
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can view their donations"
            );
        }

        List<DonationResponse> donations = donationService
                .getDonationsByDonor(user)
                .stream()
                .map(DonationResponse::new)
                .toList();

        return ResponseEntity.ok(donations);
    }
    
    
}

