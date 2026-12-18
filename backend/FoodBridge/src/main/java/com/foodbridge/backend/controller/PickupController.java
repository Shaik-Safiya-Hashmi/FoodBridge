
package com.foodbridge.backend.controller;


import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;

import com.foodbridge.backend.dto.PickupCreateRequest;
import com.foodbridge.backend.dto.PickupResponse;
import com.foodbridge.backend.dto.PickupStatusUpdateRequest;
import com.foodbridge.backend.dto.PickupVerificationResponse;
import com.foodbridge.backend.entity.Pickup;
import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.service.PickupService;




@RestController
@RequestMapping("/api/pickups")
public class PickupController {

    private final PickupService pickupService;

    public PickupController(PickupService pickupService) {
        this.pickupService = pickupService;
    }

    // 1. View available pickup tasks
    @GetMapping("/available")
    public ResponseEntity<List<PickupResponse>> getAvailablePickups(
            @AuthenticationPrincipal User user) {

        if (user.getRole() != Role.VOLUNTEER_DRIVER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(
                pickupService.getAvailablePickups());
    }

    // 2. Assign volunteer to pickup
    @PatchMapping("/{id}/assign")
    public ResponseEntity<PickupResponse> assignVolunteer(
            @PathVariable Long id,
            @AuthenticationPrincipal User volunteer) {

        return ResponseEntity.ok(
                pickupService.assignVolunteer(id, volunteer));
    }

    // 3. View my assigned pickups
    @GetMapping("/my")
    public ResponseEntity<List<PickupResponse>> getMyPickups(
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(
                pickupService.getMyPickups(currentUser));
    }

    // 4. Schedule pickup
    @PostMapping
    public ResponseEntity<PickupResponse> createPickup(
            @Valid @RequestBody PickupCreateRequest request,
            @AuthenticationPrincipal User donor) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pickupService.createPickup(request, donor));
    }

    // 5. Update pickup status
    @PatchMapping("/{id}/status")
    public ResponseEntity<PickupResponse> updatePickupStatus(
            @PathVariable Long id,
            @Valid @RequestBody PickupStatusUpdateRequest request,
            @AuthenticationPrincipal User volunteer) {

        return ResponseEntity.ok(
                pickupService.updatePickupStatus(id, request, volunteer));
    }

    // 6. View pickup details
    @GetMapping("/{id}")
    public ResponseEntity<PickupResponse> getPickupById(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(
                pickupService.getPickupById(id, user));
    }

    // 7. Donor verifies pickup
    @PostMapping("/{id}/verify/donor")
    public ResponseEntity<PickupVerificationResponse> verifyByDonor(
            @PathVariable Long id,
            @AuthenticationPrincipal User donor) {

        return ResponseEntity.ok(
                pickupService.verifyByDonor(id, donor));
    }

    // 8. Organization verifies pickup
    @PostMapping("/{id}/verify/recipient")
    public ResponseEntity<PickupVerificationResponse> verifyByRecipient(
            @PathVariable Long id,
            @AuthenticationPrincipal User recipient) {

        return ResponseEntity.ok(
                pickupService.verifyByRecipient(id, recipient));
    }

    // 9. View verification details
    @GetMapping("/{id}/verification")
    public ResponseEntity<PickupVerificationResponse> getVerificationDetails(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(
                pickupService.getVerificationDetails(id, user));
    }

@PostMapping(value = "/{id}/proof", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ResponseEntity<String> uploadProof(
        @PathVariable Long id,
        @RequestParam("file") MultipartFile file,
        @AuthenticationPrincipal User volunteer) throws java.io.IOException {

    return ResponseEntity.ok(
            pickupService.uploadDeliveryProof(id, file, volunteer)
    );
}

@GetMapping("/{id}/proof")
public ResponseEntity<byte[]> getProof(
        @PathVariable Long id,
        @AuthenticationPrincipal User user) {

    Pickup pickup = pickupService.getDeliveryProof(id, user);

    return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(pickup.getProofContentType()))
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
            .body(pickup.getProofData());
}

}
