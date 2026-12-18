package com.foodbridge.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.service.UserService;
import com.foodbridge.backend.dto.ChangePasswordRequest;
import com.foodbridge.backend.dto.ProfileResponse;
import com.foodbridge.backend.dto.UpdateProfileRequest;

@RestController
@RequestMapping("/api/auth")
public class ProfileController {

    private final UserService userService;

    public ProfileController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<ProfileResponse> getProfile(
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        ProfileResponse response = new ProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getAddress()
        );

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<ProfileResponse> updateProfile(
            Authentication authentication,
            @RequestBody UpdateProfileRequest request) {

        User currentUser = (User) authentication.getPrincipal();

        User updatedUser = userService.updateProfile(currentUser, request);

        ProfileResponse response = new ProfileResponse(
                updatedUser.getId(),
                updatedUser.getName(),
                updatedUser.getEmail(),
                updatedUser.getPhone(),
                updatedUser.getRole().name(),
                updatedUser.getAddress()
        );

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/change-password")
    public ResponseEntity<String> changePassword(
            Authentication authentication,
            @RequestBody ChangePasswordRequest request) {

        User user = (User) authentication.getPrincipal();

        userService.changePassword(user, request);

        return ResponseEntity.ok("Password changed successfully");
    }
}