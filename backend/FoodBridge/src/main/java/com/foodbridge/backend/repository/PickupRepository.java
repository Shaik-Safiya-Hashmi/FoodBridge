
package com.foodbridge.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.foodbridge.backend.entity.Pickup;
import com.foodbridge.backend.entity.PickupStatus;
import com.foodbridge.backend.entity.User;

public interface PickupRepository extends JpaRepository<Pickup, Long> {

    List<Pickup> findByStatus(PickupStatus status);

    // Volunteer: pickups assigned to them
    List<Pickup> findByVolunteer(User volunteer);

    List<Pickup> findByVolunteerAndStatus(
            User volunteer, PickupStatus status);

    // Donor: pickups related to their donations
    List<Pickup> findByFoodRequest_Donation_Donor(User donor);

    // Recipient organization: pickups related to their food requests
    List<Pickup> findByFoodRequest_Requester(User requester);

    boolean existsByFoodRequestId(Long foodRequestId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query(
        "SELECT p FROM Pickup p WHERE p.id = :id"
    )
    Optional<Pickup> findByIdForUpdate(@Param("id") Long id);
}
