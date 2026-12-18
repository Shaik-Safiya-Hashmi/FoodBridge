
package com.foodbridge.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.foodbridge.backend.entity.FoodRequest;
import com.foodbridge.backend.entity.FoodRequestStatus;
import com.foodbridge.backend.entity.Donation;
import com.foodbridge.backend.entity.User;

@Repository
public interface FoodRequestRepository
        extends JpaRepository<FoodRequest, Long> {

    List<FoodRequest> findByRequester(User requester);

    List<FoodRequest> findByDonation(Donation donation);

    List<FoodRequest> findByStatus(FoodRequestStatus status);

    List<FoodRequest> findByDonationDonor(User donor);
}

