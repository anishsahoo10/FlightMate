package com.flightmate.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "flight_tickets")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FlightTicket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // OCR-extracted fields
    @Column(length = 20)
    private String flightNumber;

    private LocalDate departureDate;

    private LocalTime departureTime;

    @Column(length = 200)
    private String departureAirport;

    @Column(length = 200)
    private String arrivalAirport;

    @Column(length = 15)
    private String flightType;   // DOMESTIC | INTERNATIONAL

    // Raw OCR output — kept for debugging / manual correction
    @Column(columnDefinition = "TEXT")
    private String rawOcrText;

    // Original uploaded filename
    @Column(length = 255)
    private String originalFileName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private TicketStatus status = TicketStatus.PENDING_REVIEW;

    @CreationTimestamp
    @Column(updatable = false)
    private Instant uploadedAt;

    public enum TicketStatus {
        PENDING_REVIEW,   // OCR done, user hasn't confirmed yet
        CONFIRMED,        // User confirmed the details
        PROCESSING_FAILED // OCR failed
    }
}
