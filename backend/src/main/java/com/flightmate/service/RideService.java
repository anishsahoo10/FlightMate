package com.flightmate.service;

import com.flightmate.dto.BookRideRequest;
import com.flightmate.dto.RideBookingDto;
import com.flightmate.entity.Driver;
import com.flightmate.entity.RideBooking;
import com.flightmate.entity.Trip;
import com.flightmate.entity.User;
import com.flightmate.exception.ApiException;
import com.flightmate.repository.DriverRepository;
import com.flightmate.repository.RideBookingRepository;
import com.flightmate.repository.TripRepository;
import com.flightmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RideService {

    private final RideBookingRepository rideRepository;
    private final TripRepository tripRepository;
    private final DriverRepository driverRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    private final SecureRandom random = new SecureRandom();

    /**
     * Book a ride for a planned trip.
     * Auto-assigns the first available EV driver.
     */
    @Transactional
    public RideBookingDto bookRide(BookRideRequest req, String userEmail) {
        User user = getUser(userEmail);
        Trip trip = getTrip(req.getTripId(), user.getId());

        // Check trip has a recommended departure time
        if (trip.getRecommendedDeparture() == null) {
            throw new ApiException(
                "Journey plan is incomplete. Please plan your journey first.",
                HttpStatus.BAD_REQUEST);
        }

        // Check if a ride is already booked for this trip
        rideRepository.findByTripId(trip.getId()).ifPresent(existing -> {
            if (existing.getStatus() != RideBooking.RideStatus.CANCELLED) {
                throw new ApiException(
                    "A ride is already booked for this trip. Cancel it first to rebook.",
                    HttpStatus.CONFLICT);
            }
        });

        // Assign first available driver
        Driver driver = driverRepository.findFirstByIsAvailableTrue()
                .orElseThrow(() -> new ApiException(
                    "No drivers available right now. Please try again in a few minutes.",
                    HttpStatus.SERVICE_UNAVAILABLE));

        // Mark driver as unavailable
        driver.setIsAvailable(false);
        driverRepository.save(driver);

        // Generate 6-digit OTP
        String otp = String.format("%06d", random.nextInt(1_000_000));

        RideBooking booking = RideBooking.builder()
                .trip(trip)
                .driver(driver)
                .scheduledPickup(trip.getRecommendedDeparture())
                .status(RideBooking.RideStatus.ASSIGNED)
                .pickupOtp(otp)
                .notes(req.getNotes())
                .confirmedAt(Instant.now())
                .build();

        rideRepository.save(booking);

        // Update trip status
        trip.setStatus(Trip.TripStatus.RIDE_SCHEDULED);
        tripRepository.save(trip);

        // Send confirmation email async
        emailService.sendBookingConfirmation(booking, user.getEmail(), user.getFullName());

        log.info("Ride booked: tripId={}, driver={}, pickup={}",
                trip.getId(), driver.getName(), trip.getRecommendedDeparture());

        return RideBookingDto.from(booking);
    }

    /**
     * Cancel an existing ride.
     */
    @Transactional
    public RideBookingDto cancelRide(Long bookingId, String userEmail) {
        User user = getUser(userEmail);
        RideBooking booking = rideRepository.findByIdAndTrip_UserId(bookingId, user.getId())
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        if (booking.getStatus() == RideBooking.RideStatus.COMPLETED) {
            throw new ApiException("Cannot cancel a completed ride", HttpStatus.BAD_REQUEST);
        }

        // Free up the driver
        if (booking.getDriver() != null) {
            booking.getDriver().setIsAvailable(true);
            driverRepository.save(booking.getDriver());
        }

        booking.setStatus(RideBooking.RideStatus.CANCELLED);
        rideRepository.save(booking);

        // Revert trip status
        Trip trip = booking.getTrip();
        trip.setStatus(Trip.TripStatus.PLANNED);
        tripRepository.save(trip);

        log.info("Ride cancelled: bookingId={}", bookingId);
        return RideBookingDto.from(booking);
    }

    /**
     * Simulate ride status progression (for demo/testing).
     * ASSIGNED → EN_ROUTE → ARRIVED → COMPLETED
     */
    @Transactional
    public RideBookingDto updateStatus(Long bookingId, String newStatus, String userEmail) {
        User user = getUser(userEmail);
        RideBooking booking = rideRepository.findByIdAndTrip_UserId(bookingId, user.getId())
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        RideBooking.RideStatus status;
        try {
            status = RideBooking.RideStatus.valueOf(newStatus.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException("Invalid status: " + newStatus, HttpStatus.BAD_REQUEST);
        }

        booking.setStatus(status);

        if (status == RideBooking.RideStatus.COMPLETED) {
            booking.getTrip().setStatus(Trip.TripStatus.COMPLETED);
            tripRepository.save(booking.getTrip());
            // Free driver after completion
            if (booking.getDriver() != null) {
                booking.getDriver().setIsAvailable(true);
                driverRepository.save(booking.getDriver());
            }
        }

        rideRepository.save(booking);
        return RideBookingDto.from(booking);
    }

    /** Get ride booking by trip ID. */
    public RideBookingDto getRideByTrip(Long tripId, String userEmail) {
        User user = getUser(userEmail);
        RideBooking booking = rideRepository.findByTripId(tripId)
                .orElseThrow(() -> new ApiException("No ride booked for this trip", HttpStatus.NOT_FOUND));

        if (!booking.getTrip().getUser().getId().equals(user.getId())) {
            throw new ApiException("Not found", HttpStatus.NOT_FOUND);
        }
        return RideBookingDto.from(booking);
    }

    /** Get ride booking by booking ID. */
    public RideBookingDto getRide(Long bookingId, String userEmail) {
        User user = getUser(userEmail);
        RideBooking booking = rideRepository.findByIdAndTrip_UserId(bookingId, user.getId())
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));
        return RideBookingDto.from(booking);
    }

    /** Get all rides for the current user. */
    public List<RideBookingDto> getMyRides(String userEmail) {
        User user = getUser(userEmail);
        return rideRepository.findByTrip_UserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(RideBookingDto::from).toList();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));
    }

    private Trip getTrip(Long tripId, Long userId) {
        return tripRepository.findByIdAndUserId(tripId, userId)
                .orElseThrow(() -> new ApiException("Trip not found", HttpStatus.NOT_FOUND));
    }
}
