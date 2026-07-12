package com.flightmate.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.flightmate.entity.FlightTicket;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Response DTO for a flight ticket — sent to the frontend after upload or confirmation.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightTicketDto {

    private Long id;
    private String flightNumber;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate departureDate;

    @JsonFormat(pattern = "HH:mm")
    private LocalTime departureTime;

    private String departureAirport;
    private String arrivalAirport;
    private String flightType;
    private String status;
    private String originalFileName;
    private Instant uploadedAt;

    public static FlightTicketDto from(FlightTicket ticket) {
        return FlightTicketDto.builder()
                .id(ticket.getId())
                .flightNumber(ticket.getFlightNumber())
                .departureDate(ticket.getDepartureDate())
                .departureTime(ticket.getDepartureTime())
                .departureAirport(ticket.getDepartureAirport())
                .arrivalAirport(ticket.getArrivalAirport())
                .flightType(ticket.getFlightType())
                .status(ticket.getStatus().name())
                .originalFileName(ticket.getOriginalFileName())
                .uploadedAt(ticket.getUploadedAt())
                .build();
    }
}
