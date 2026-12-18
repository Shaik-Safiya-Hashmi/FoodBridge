
package com.foodbridge.backend.dto;

import com.foodbridge.backend.entity.VolunteerAvailability;
import jakarta.validation.constraints.NotNull;

public class VolunteerAvailabilityRequest {

    @NotNull
    private VolunteerAvailability availability;

    public VolunteerAvailability getAvailability() {
        return availability;
    }

    public void setAvailability(VolunteerAvailability availability) {
        this.availability = availability;
    }
}
