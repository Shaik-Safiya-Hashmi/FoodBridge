
package com.foodbridge.backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.foodbridge.backend.dto.CertificateResponse;
import com.foodbridge.backend.entity.Certificate;
import com.foodbridge.backend.entity.Pickup;
import com.foodbridge.backend.entity.PickupStatus;
import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.repository.CertificateRepository;
import com.foodbridge.backend.repository.PickupRepository;

import java.io.IOException;

@Service
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final PickupRepository pickupRepository;
    private final CertificatePdfService certificatePdfService;

    public CertificateService(
            CertificateRepository certificateRepository,
            PickupRepository pickupRepository,
            CertificatePdfService certificatePdfService) {

        this.certificateRepository = certificateRepository;
        this.pickupRepository = pickupRepository;
        this.certificatePdfService = certificatePdfService;
    }

    public List<CertificateResponse> getMyCertificates(User volunteer) {
        return certificateRepository
                .findByVolunteerOrderByIssuedAtDesc(volunteer)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CertificateResponse generateIndividualCertificate(
            Long pickupId, User volunteer) {

        if (volunteer.getRole() != Role.VOLUNTEER_DRIVER) {
            throw new RuntimeException("Only volunteers can generate certificates");
        }

        Pickup pickup = pickupRepository.findById(pickupId)
                .orElseThrow(() -> new RuntimeException("Pickup not found"));

        if (pickup.getVolunteer() == null
                || !pickup.getVolunteer().getId().equals(volunteer.getId())) {
            throw new RuntimeException("This pickup is not assigned to you");
        }

        if (pickup.getStatus() != PickupStatus.DELIVERED
                || !pickup.isDonorVerified()
                || !pickup.isRecipientVerified()) {
            throw new RuntimeException(
                    "Both donor and recipient must verify the delivery");
        }

        if (certificateRepository.existsByVolunteerAndPickupIdAndCertificateType(
                volunteer, pickupId, "INDIVIDUAL")) {
            throw new RuntimeException("Certificate already generated");
        }

        Certificate certificate = new Certificate();
        certificate.setVolunteer(volunteer);
        certificate.setCertificateType("INDIVIDUAL");
        certificate.setCertificateNumber("FB-" + UUID.randomUUID());
        certificate.setPickupId(pickupId);
        certificate.setIssuedAt(LocalDateTime.now());

        certificateRepository.save(certificate);

        return toResponse(certificate);
    }

    private CertificateResponse toResponse(Certificate certificate) {
        return new CertificateResponse(
                certificate.getId(),
                certificate.getVolunteer().getName(),
                certificate.getCertificateType(),
                certificate.getCertificateNumber(),
                certificate.getPickupId(),
                certificate.getTotalDeliveries(),
                certificate.getTotalFoodDelivered(),
                certificate.getIssuedAt());
    }

@Transactional
public List<CertificateResponse> generateMilestoneCertificates(User volunteer) {

    if (volunteer.getRole() != Role.VOLUNTEER_DRIVER) {
        throw new RuntimeException("Only volunteers can generate certificates");
    }

    List<Pickup> completedPickups = pickupRepository.findByVolunteer(volunteer)
            .stream()
            .filter(p -> p.getStatus() == PickupStatus.DELIVERED
                    && p.isDonorVerified()
                    && p.isRecipientVerified())
            .toList();

    int totalDeliveries = completedPickups.size();

    int[] milestones = {1, 5, 10, 25, 50, 100};

    String[] titles = {
        "First Step of Kindness",
        "Dedicated Volunteer",
        "FoodBridge Hero",
        "Community Champion",
        "Hunger Relief Champion",
        "FoodBridge Legend"
    };

    for (int i = 0; i < milestones.length; i++) {

        int milestone = milestones[i];

        if (totalDeliveries >= milestone
                && !certificateRepository
                .existsByVolunteerAndCertificateTypeAndTotalDeliveries(
                        volunteer, "MILESTONE", milestone)) {

            Certificate certificate = new Certificate();

            certificate.setVolunteer(volunteer);
            certificate.setCertificateType("MILESTONE");
            certificate.setCertificateNumber("FB-" + UUID.randomUUID());
            certificate.setTotalDeliveries(milestone);
            certificate.setIssuedAt(LocalDateTime.now());

            certificateRepository.save(certificate);
        }
    }

    return getMyCertificates(volunteer);
}
public byte[] downloadCertificate(Long certificateId, User volunteer)
        throws IOException {

    Certificate certificate = certificateRepository.findById(certificateId)
            .orElseThrow(() -> new RuntimeException("Certificate not found"));

    if (!certificate.getVolunteer().getId().equals(volunteer.getId())) {
        throw new RuntimeException("You cannot download another volunteer's certificate");
    }

    return certificatePdfService.generate(certificate);
}

}

