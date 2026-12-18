
package com.foodbridge.backend.repository;

import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.entity.VolunteerAvailability;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository
        extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
    
    @Query(value = "SELECT COALESCE(MAX(role_user_id), 0) + 1 FROM users WHERE role = :role", nativeQuery = true)
    Long getNextRoleUserId(@Param("role") String role);
    
    List<User> findByRoleAndAvailability(
            Role role,
            VolunteerAvailability availability
    );
}

