
package com.foodbridge.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.foodbridge.backend.entity.Feedback;
import com.foodbridge.backend.entity.Pickup;
import com.foodbridge.backend.entity.User;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    List<Feedback> findByUser(User user);

    List<Feedback> findByPickup(Pickup pickup);

    boolean existsByPickupAndUser(Pickup pickup, User user);
}
