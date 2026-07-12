package com.flightmate.controller;

import com.flightmate.dto.BookRideRequest;
import com.flightmate.dto.RideBookingDto;
import com.flightmate.service.RideService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
@RequiredArgsConstructor
public class RideController {

    private final RideService rideService;

    /** POST /api/rides/book — book a ride for a trip */
    @PostMapping("/book")
    public ResponseEntity<RideBookingDto> book(
            @Valid @RequestBody BookRideRequest request,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(rideService.bookRide(request, auth.getName()));
    }

    /** GET /api/rides — all rides for current user */
    @GetMapping
    public ResponseEntity<List<RideBookingDto>> list(Authentication auth) {
        return ResponseEntity.ok(rideService.getMyRides(auth.getName()));
    }

    /** GET /api/rides/{id} — single booking */
    @GetMapping("/{id}")
    public ResponseEntity<RideBookingDto> get(
            @PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(rideService.getRide(id, auth.getName()));
    }

    /** GET /api/rides/by-trip/{tripId} — booking for a trip */
    @GetMapping("/by-trip/{tripId}")
    public ResponseEntity<RideBookingDto> getByTrip(
            @PathVariable Long tripId, Authentication auth) {
        return ResponseEntity.ok(rideService.getRideByTrip(tripId, auth.getName()));
    }

    /** DELETE /api/rides/{id} — cancel a booking */
    @DeleteMapping("/{id}")
    public ResponseEntity<RideBookingDto> cancel(
            @PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(rideService.cancelRide(id, auth.getName()));
    }

    /** PATCH /api/rides/{id}/status — simulate status update (demo) */
    @PatchMapping("/{id}/status")
    public ResponseEntity<RideBookingDto> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            Authentication auth) {
        return ResponseEntity.ok(rideService.updateStatus(id, status, auth.getName()));
    }
}
