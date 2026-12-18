
package com.foodbridge.backend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.server.ResponseStatusException;

import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.repository.UserRepository;
import com.foodbridge.backend.dto.OrganizationResponse;
import com.foodbridge.backend.dto.UpdateProfileRequest;

@RestController
@RequestMapping("/api/organizations")
public class OrganizationController {

    private final UserRepository userRepository;

    public OrganizationController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrganizationResponse> getOrganization(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null ||
                currentUser.getRole() != Role.RECIPIENT_ORGANIZATION ||
                !currentUser.getId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only view your own organization details"
            );
        }

        User organization = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Organization not found"
                ));

        OrganizationResponse response = new OrganizationResponse(
                organization.getId(),
                organization.getName(),
                organization.getEmail(),
                organization.getPhone(),
                organization.getRole().name(),
                organization.getAddress()
        );

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<OrganizationResponse> updateOrganization(
            @PathVariable Long id,
            @RequestBody UpdateProfileRequest request,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null ||
                currentUser.getRole() != Role.RECIPIENT_ORGANIZATION ||
                !currentUser.getId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only update your own organization details"
            );
        }

        User organization = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Organization not found"
                ));

        if (request.getName() != null && !request.getName().isBlank()) {
            organization.setName(request.getName());
        }

        if (request.getPhone() != null) {
            organization.setPhone(request.getPhone());
        }

        if (request.getAddress() != null) {
            organization.setAddress(request.getAddress());
        }

        userRepository.save(organization);

        OrganizationResponse response = new OrganizationResponse(
                organization.getId(),
                organization.getName(),
                organization.getEmail(),
                organization.getPhone(),
                organization.getRole().name(),
                organization.getAddress()
        );

        return ResponseEntity.ok(response);
    }
}
