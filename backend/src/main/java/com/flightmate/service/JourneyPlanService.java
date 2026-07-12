package com.flightmate.service;

import com.flightmate.dto.TripPlanDto;
import com.flightmate.dto.TripPlanRequest;
import com.flightmate.entity.FlightTicket;
import com.flightmate.entity.Trip;
import com.flightmate.entity.User;
import com.flightmate.exception.ApiException;
import com.flightmate.repository.FlightTicketRepository;
import com.flightmate.repository.TripRepository;
import com.flightmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class JourneyPlanService {

    private final TripRepository tripRepository;
    private final FlightTicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final RoutingService routingService;
    private final AirportRegistry airportRegistry;

    private static final int DOMESTIC_BUFFER_MIN     = 90;
    private static final int INTERNATIONAL_BUFFER_MIN = 180;
    private static final int DEFAULT_EXTRA_BUFFER_MIN = 30;

    @Transactional
    public TripPlanDto planJourney(TripPlanRequest req, String userEmail) {
        User user = getUser(userEmail);
        FlightTicket ticket = getConfirmedTicket(req.getTicketId(), user.getId());

        if (ticket.getDepartureDate() == null || ticket.getDepartureTime() == null) {
            throw new ApiException(
                "Flight departure date/time is missing. Please confirm your ticket first.",
                HttpStatus.BAD_REQUEST);
        }

        Trip trip = tripRepository.findByTicketIdAndUserId(ticket.getId(), user.getId())
                .orElse(Trip.builder().user(user).ticket(ticket).build());

        int reportingBuffer = "INTERNATIONAL".equalsIgnoreCase(ticket.getFlightType())
                ? INTERNATIONAL_BUFFER_MIN : DOMESTIC_BUFFER_MIN;
        int extraBuffer = req.getExtraBufferMinutes() != null
                ? req.getExtraBufferMinutes() : DEFAULT_EXTRA_BUFFER_MIN;

        trip.setPickupAddress(req.getPickupAddress());
        trip.setReportingBufferMinutes(reportingBuffer);
        trip.setExtraBufferMinutes(extraBuffer);

        // ── Step 1: Geocode pickup via Nominatim ─────────────────────────────
        double[] pickupCoords = routingService.geocode(req.getPickupAddress());
        if (pickupCoords == null) {
            throw new ApiException(
                "Could not find '" + req.getPickupAddress() +
                "'. Please enter a more specific address (e.g. 'Connaught Place, New Delhi').",
                HttpStatus.BAD_REQUEST);
        }
        trip.setPickupLng(pickupCoords[0]);
        trip.setPickupLat(pickupCoords[1]);

        // ── Step 2: Airport coordinates from registry ─────────────────────────
        double[] airportCoords = airportRegistry.getCoordinates(ticket.getDepartureAirport());
        if (airportCoords == null) {
            throw new ApiException(
                "Airport '" + ticket.getDepartureAirport() + "' is not in our registry. " +
                "Please check the IATA code on your ticket.",
                HttpStatus.BAD_REQUEST);
        }

        // ── Step 3: Driving route via OSRM ───────────────────────────────────
        RoutingService.RouteResult route = routingService.getDrivingRoute(pickupCoords, airportCoords);
        int travelMinutes;

        if (route != null) {
            travelMinutes = route.durationMinutes();
            trip.setTravelTimeMinutes(travelMinutes);
            trip.setDistanceKm(route.distanceKm());
            trip.setTravelTimeEstimated(false);
        } else {
            // OSRM failed — use 60 min estimate and flag it
            travelMinutes = 60;
            trip.setTravelTimeMinutes(travelMinutes);
            trip.setTravelTimeEstimated(true);
            log.warn("OSRM failed for {}→{}. Using 60 min estimate.",
                    req.getPickupAddress(), ticket.getDepartureAirport());
        }

        // ── Step 4: Get route geometry for map display ────────────────────────
        String geometry = routingService.getRouteGeometry(pickupCoords, airportCoords);
        trip.setRouteGeometry(geometry);

        // ── Step 5: Calculate recommended departure time ──────────────────────
        LocalDateTime flightDT = LocalDateTime.of(
                ticket.getDepartureDate(), ticket.getDepartureTime());
        int totalBuffer = reportingBuffer + extraBuffer + travelMinutes;
        LocalDateTime recommendedDeparture = flightDT.minusMinutes(totalBuffer);
        trip.setRecommendedDeparture(recommendedDeparture);

        log.info("Journey planned — flight: {}, leave by: {}, total buffer: {} min",
                flightDT, recommendedDeparture, totalBuffer);

        tripRepository.save(trip);
        return TripPlanDto.from(trip);
    }

    public List<TripPlanDto> getMyTrips(String userEmail) {
        User user = getUser(userEmail);
        return tripRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(TripPlanDto::from).toList();
    }

    public TripPlanDto getTrip(Long tripId, String userEmail) {
        User user = getUser(userEmail);
        Trip trip = tripRepository.findByIdAndUserId(tripId, user.getId())
                .orElseThrow(() -> new ApiException("Trip not found", HttpStatus.NOT_FOUND));
        return TripPlanDto.from(trip);
    }

    public TripPlanDto getTripByTicket(Long ticketId, String userEmail) {
        User user = getUser(userEmail);
        Trip trip = tripRepository.findByTicketIdAndUserId(ticketId, user.getId())
                .orElseThrow(() -> new ApiException(
                    "No journey plan found for this ticket", HttpStatus.NOT_FOUND));
        return TripPlanDto.from(trip);
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));
    }

    private FlightTicket getConfirmedTicket(Long ticketId, Long userId) {
        FlightTicket ticket = ticketRepository.findByIdAndUserId(ticketId, userId)
                .orElseThrow(() -> new ApiException("Ticket not found", HttpStatus.NOT_FOUND));
        if (ticket.getStatus() != FlightTicket.TicketStatus.CONFIRMED) {
            throw new ApiException(
                "Please confirm your flight details before planning the journey.",
                HttpStatus.BAD_REQUEST);
        }
        return ticket;
    }
}
