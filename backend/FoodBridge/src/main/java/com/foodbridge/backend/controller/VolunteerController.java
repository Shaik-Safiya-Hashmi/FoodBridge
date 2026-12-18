
package com.foodbridge.backend.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.foodbridge.backend.dto.VolunteerAvailabilityRequest;
import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.repository.UserRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/volunteers")
public class VolunteerController {

    private final UserRepository userRepository;

    public VolunteerController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PatchMapping("/availability")
    public ResponseEntity<?> updateAvailability(
            @Valid @RequestBody VolunteerAvailabilityRequest request,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null ||
                currentUser.getRole() != Role.VOLUNTEER_DRIVER) {
            return ResponseEntity.status(403)
                    .body("Only volunteers can update availability");
        }

        currentUser.setAvailability(request.getAvailability());

        User savedUser = userRepository.save(currentUser);

        return ResponseEntity.ok(Map.of(
                "message", "Availability updated successfully",
                "userId", savedUser.getId(),
                "availability", savedUser.getAvailability()
        ));
    }
}
