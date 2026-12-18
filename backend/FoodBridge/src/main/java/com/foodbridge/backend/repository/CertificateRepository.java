
package com.foodbridge.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.foodbridge.backend.entity.Certificate;
import com.foodbridge.backend.entity.User;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Long> {

    List<Certificate> findByVolunteerOrderByIssuedAtDesc(User volunteer);

    Optional<Certificate> findByCertificateNumber(String certificateNumber);

    boolean existsByVolunteerAndPickupIdAndCertificateType(
            User volunteer, Long pickupId, String certificateType);

    boolean existsByVolunteerAndCertificateTypeAndTotalDeliveries(
            User volunteer, String certificateType, Integer totalDeliveries);
}

