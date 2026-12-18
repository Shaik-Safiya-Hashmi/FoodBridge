
package com.foodbridge.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.foodbridge.backend.entity.Donation;
import com.foodbridge.backend.entity.DonationStatus;
import com.foodbridge.backend.entity.User;

@Repository
public interface DonationRepository extends JpaRepository<Donation, Long> {

    List<Donation> findByDonor(User donor);

    List<Donation> findByStatus(DonationStatus status);

    List<Donation> findByDonorAndStatus(User donor, DonationStatus status);
    
    List<Donation> findByStatusAndFoodNameContainingIgnoreCase(
            DonationStatus status, String foodName);
}

