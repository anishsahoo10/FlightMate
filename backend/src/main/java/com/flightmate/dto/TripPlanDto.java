package com.flightmate.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.flightmate.entity.Trip;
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
public class TripPlanDto {

    private Long id;
    private Long ticketId;

    // Ticket summary (for display)
    private String flightNumber;
    private String departureAirport;
    private String arrivalAirport;
    private String flightType;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime flightDateTime;

    // Pickup
    private String pickupAddress;
    private Double pickupLat;
    private Double pickupLng;

    // Calculations
    private Integer travelTimeMinutes;
    private Double distanceKm;
    private Boolean travelTimeEstimated;
    private String routeGeometry;   // GeoJSON for map rendering
    private Integer reportingBufferMinutes;
    private Integer extraBufferMinutes;
    private Integer totalBufferMinutes;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime recommendedDeparture;

    // Human-readable breakdown
    private String departureExplanation;

    private String status;
    private Instant createdAt;

    public static TripPlanDto from(Trip trip) {
        FlightTicketDto ticket = FlightTicketDto.from(trip.getTicket());

        LocalDateTime flightDT = null;
        if (trip.getTicket().getDepartureDate() != null && trip.getTicket().getDepartureTime() != null) {
            flightDT = LocalDateTime.of(
                    trip.getTicket().getDepartureDate(),
                    trip.getTicket().getDepartureTime()
            );
        }

        int total = (trip.getReportingBufferMinutes() != null ? trip.getReportingBufferMinutes() : 0)
                  + (trip.getExtraBufferMinutes() != null ? trip.getExtraBufferMinutes() : 0)
                  + (trip.getTravelTimeMinutes() != null ? trip.getTravelTimeMinutes() : 0);

        String explanation = buildExplanation(trip);

        return TripPlanDto.builder()
                .id(trip.getId())
                .ticketId(trip.getTicket().getId())
                .flightNumber(trip.getTicket().getFlightNumber())
                .departureAirport(trip.getTicket().getDepartureAirport())
                .arrivalAirport(trip.getTicket().getArrivalAirport())
                .flightType(trip.getTicket().getFlightType())
                .flightDateTime(flightDT)
                .pickupAddress(trip.getPickupAddress())
                .pickupLat(trip.getPickupLat())
                .pickupLng(trip.getPickupLng())
                .travelTimeMinutes(trip.getTravelTimeMinutes())
                .distanceKm(trip.getDistanceKm())
                .travelTimeEstimated(Boolean.TRUE.equals(trip.getTravelTimeEstimated()))
                .routeGeometry(trip.getRouteGeometry())
                .reportingBufferMinutes(trip.getReportingBufferMinutes())
                .extraBufferMinutes(trip.getExtraBufferMinutes())
                .totalBufferMinutes(total)
                .recommendedDeparture(trip.getRecommendedDeparture())
                .departureExplanation(explanation)
                .status(trip.getStatus().name())
                .createdAt(trip.getCreatedAt())
                .build();
    }

    private static String buildExplanation(Trip trip) {
        if (trip.getRecommendedDeparture() == null) return null;

        StringBuilder sb = new StringBuilder();
        sb.append("Flight at ").append(
            trip.getTicket().getDepartureTime() != null
                ? trip.getTicket().getDepartureTime().toString() : "?");
        sb.append(" − ").append(trip.getReportingBufferMinutes()).append(" min check-in");
        sb.append(" − ").append(trip.getTravelTimeMinutes()).append(" min travel");
        sb.append(" − ").append(trip.getExtraBufferMinutes()).append(" min buffer");
        sb.append(" = Leave by ").append(
            trip.getRecommendedDeparture().toLocalTime().toString());
        return sb.toString();
    }
}
