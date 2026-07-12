package com.flightmate.controller;

import com.flightmate.dto.TripPlanDto;
import com.flightmate.dto.TripPlanRequest;
import com.flightmate.service.JourneyPlanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
public class TripController {

    private final JourneyPlanService journeyPlanService;

    /**
     * POST /api/trips/plan
     * Body: { ticketId, pickupAddress, extraBufferMinutes? }
     * Returns full TripPlanDto with recommended departure time
     */
    @PostMapping("/plan")
    public ResponseEntity<TripPlanDto> plan(
            @Valid @RequestBody TripPlanRequest request,
            Authentication auth) {
        TripPlanDto dto = journeyPlanService.planJourney(request, auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    /**
     * GET /api/trips
     * Returns all trips for the current user
     */
    @GetMapping
    public ResponseEntity<List<TripPlanDto>> list(Authentication auth) {
        return ResponseEntity.ok(journeyPlanService.getMyTrips(auth.getName()));
    }

    /**
     * GET /api/trips/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<TripPlanDto> get(
            @PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(journeyPlanService.getTrip(id, auth.getName()));
    }

    /**
     * GET /api/trips/by-ticket/{ticketId}
     * Get the trip plan for a specific ticket
     */
    @GetMapping("/by-ticket/{ticketId}")
    public ResponseEntity<TripPlanDto> getByTicket(
            @PathVariable Long ticketId, Authentication auth) {
        return ResponseEntity.ok(journeyPlanService.getTripByTicket(ticketId, auth.getName()));
    }
}
