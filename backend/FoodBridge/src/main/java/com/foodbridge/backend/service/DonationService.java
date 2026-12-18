
package com.foodbridge.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.foodbridge.backend.dto.DonationRequest;
import com.foodbridge.backend.entity.Donation;
import com.foodbridge.backend.entity.DonationStatus;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.repository.DonationRepository;

@Service
public class DonationService {

    private final DonationRepository donationRepository;

    public DonationService(DonationRepository donationRepository) {
        this.donationRepository = donationRepository;
    }

    public Donation createDonation(DonationRequest request, User donor) {

        Donation donation = new Donation();

        donation.setFoodName(request.getFoodName());
        donation.setDescription(request.getDescription());
        donation.setQuantity(request.getQuantity());
        donation.setQuantityUnit(request.getQuantityUnit());
        donation.setPickupAddress(request.getPickupAddress());
        donation.setExpiryDate(request.getExpiryDate());
        donation.setDonor(donor);
        donation.setStatus(DonationStatus.AVAILABLE);

        return donationRepository.save(donation);
    }

    public List<Donation> getAllAvailableDonations() {
        return donationRepository.findByStatus(DonationStatus.AVAILABLE);
    }

    public List<Donation> getDonationsByDonor(User donor) {
        return donationRepository.findByDonor(donor);
    }
    public List<Donation> searchDonations(String keyword) {
        return donationRepository
                .findByStatusAndFoodNameContainingIgnoreCase(
                        DonationStatus.AVAILABLE,
                        keyword
                );
    }
    public Donation getDonationById(Long id) {
        return donationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Donation not found"
                ));
    }
    public Donation updateDonation(
            Long id,
            DonationRequest request,
            User donor) {

        Donation donation = donationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Donation not found"));

        if (!donation.getDonor().getId().equals(donor.getId())) {
            throw new RuntimeException(
                    "You can only update your own donation");
        }

        if (donation.getStatus() != DonationStatus.AVAILABLE) {
            throw new RuntimeException(
                    "Only available donations can be updated");
        }

        donation.setFoodName(request.getFoodName());
        donation.setDescription(request.getDescription());
        donation.setQuantity(request.getQuantity());
        donation.setQuantityUnit(request.getQuantityUnit());
        donation.setPickupAddress(request.getPickupAddress());
        donation.setExpiryDate(request.getExpiryDate());

        return donationRepository.save(donation);
    }
    public Donation cancelDonation(Long id, User donor) {

        Donation donation = donationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Donation not found"));

        if (!donation.getDonor().getId().equals(donor.getId())) {
            throw new RuntimeException(
                    "You can only cancel your own donation");
        }

        if (donation.getStatus() != DonationStatus.AVAILABLE) {
            throw new RuntimeException(
                    "Only available donations can be cancelled");
        }

        donation.setStatus(DonationStatus.CANCELLED);

        return donationRepository.save(donation);
    }
}

