package com.flightmate.repository;

import com.flightmate.entity.RideBooking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RideBookingRepository extends JpaRepository<RideBooking, Long> {
    Optional<RideBooking> findByTripId(Long tripId);
    List<RideBooking> findByTrip_UserIdOrderByCreatedAtDesc(Long userId);
    Optional<RideBooking> findByIdAndTrip_UserId(Long id, Long userId);
}
