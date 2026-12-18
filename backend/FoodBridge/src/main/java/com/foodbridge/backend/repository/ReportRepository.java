package com.foodbridge.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.foodbridge.backend.entity.Donation;
import com.foodbridge.backend.entity.Pickup;

@Repository
public interface ReportRepository extends JpaRepository<Donation, Long> {

    @Query("SELECT COUNT(d) FROM Donation d")
    long countTotalDonations();

    @Query("""
        SELECT COALESCE(SUM(p.foodRequest.requestedQuantity), 0)
        FROM Pickup p
        WHERE p.status = com.foodbridge.backend.entity.PickupStatus.DELIVERED
    """)
    Double getTotalFoodRedistributed();

    @Query("""
        SELECT COUNT(u)
        FROM User u
        WHERE u.role = com.foodbridge.backend.entity.Role.RECIPIENT_ORGANIZATION
    """)
    long countRecipientOrganizations();
}