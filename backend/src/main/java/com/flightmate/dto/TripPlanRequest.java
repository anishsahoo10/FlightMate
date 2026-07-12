package com.flightmate.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TripPlanRequest {

    @NotNull(message = "Ticket ID is required")
    private Long ticketId;

    @NotBlank(message = "Pickup address is required")
    private String pickupAddress;

    // Optional: override buffer times (minutes)
    private Integer extraBufferMinutes;  // defaults to 30
}
