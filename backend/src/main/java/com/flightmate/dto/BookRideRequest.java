package com.flightmate.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookRideRequest {

    @NotNull(message = "Trip ID is required")
    private Long tripId;

    // Optional user notes for driver
    private String notes;
}
