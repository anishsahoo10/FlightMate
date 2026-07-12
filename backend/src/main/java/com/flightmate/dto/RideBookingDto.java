package com.flightmate.dto;

import com.flightmate.entity.RideBooking;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RideBookingDto {

    private Long id;
    private Long tripId;

    // Trip/flight summary
    private String flightNumber;
    private String departureAirport;
    private String pickupAddress;
    private LocalDateTime scheduledPickup;
    private LocalDateTime flightDateTime;

    // Driver details
    private Long driverId;
    private String driverName;
    private String vehicleModel;
    private String vehicleColor;
    private String licensePlate;
    private Double driverRating;
    private String driverPhone;

    // Booking details
    private String status;
    private String pickupOtp;
    private Instant confirmedAt;
    private Instant createdAt;

    public static RideBookingDto from(RideBooking booking) {
        var trip    = booking.getTrip();
        var ticket  = trip.getTicket();
        var driver  = booking.getDriver();

        LocalDateTime flightDT = null;
        if (ticket.getDepartureDate() != null && ticket.getDepartureTime() != null) {
            flightDT = java.time.LocalDateTime.of(
                    ticket.getDepartureDate(), ticket.getDepartureTime());
        }

        return RideBookingDto.builder()
                .id(booking.getId())
                .tripId(trip.getId())
                .flightNumber(ticket.getFlightNumber())
                .departureAirport(ticket.getDepartureAirport())
                .pickupAddress(trip.getPickupAddress())
                .scheduledPickup(booking.getScheduledPickup())
                .flightDateTime(flightDT)
                .driverId(driver != null ? driver.getId() : null)
                .driverName(driver != null ? driver.getName() : null)
                .vehicleModel(driver != null ? driver.getVehicleModel() : null)
                .vehicleColor(driver != null ? driver.getVehicleColor() : null)
                .licensePlate(driver != null ? driver.getLicensePlate() : null)
                .driverRating(driver != null ? driver.getRating() : null)
                .driverPhone(driver != null ? driver.getPhone() : null)
                .status(booking.getStatus().name())
                .pickupOtp(booking.getPickupOtp())
                .confirmedAt(booking.getConfirmedAt())
                .createdAt(booking.getCreatedAt())
                .build();
    }
}
