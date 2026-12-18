
package com.foodbridge.backend.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.foodbridge.backend.dto.CertificateResponse;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.service.CertificateService;

@RestController
@RequestMapping("/api/volunteers/certificates")
public class CertificateController {

    private final CertificateService certificateService;

    public CertificateController(CertificateService certificateService) {
        this.certificateService = certificateService;
    }

    @GetMapping
    public ResponseEntity<List<CertificateResponse>> getMyCertificates(
            @AuthenticationPrincipal User volunteer) {

        return ResponseEntity.ok(
                certificateService.getMyCertificates(volunteer));
    }

    @PostMapping("/generate/{pickupId}")
    public ResponseEntity<CertificateResponse> generateIndividual(
            @PathVariable Long pickupId,
            @AuthenticationPrincipal User volunteer) {

        return ResponseEntity.ok(
                certificateService.generateIndividualCertificate(
                        pickupId, volunteer));
    }

    @PostMapping("/generate-milestones")
    public ResponseEntity<List<CertificateResponse>> generateMilestones(
            @AuthenticationPrincipal User volunteer) {

        return ResponseEntity.ok(
                certificateService.generateMilestoneCertificates(volunteer));
    }
    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadCertificate(
            @PathVariable Long id,
            @AuthenticationPrincipal User volunteer) throws IOException {

        byte[] pdf = certificateService.downloadCertificate(id, volunteer);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=FoodBridge-Certificate.pdf")
                .body(pdf);
    }
}
