package com.flightmate.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Table(name = "trips")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Trip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id", nullable = false)
    private FlightTicket ticket;

    // Pickup location
    @Column(nullable = false, length = 500)
    private String pickupAddress;

    @Column
    private Double pickupLat;

    @Column
    private Double pickupLng;

    // Travel time from ORS
    @Column
    private Integer travelTimeMinutes;

    @Column
    private Double distanceKm;

    @Column
    @Builder.Default
    private Boolean travelTimeEstimated = false;

    // GeoJSON geometry string for drawing route on map
    @Column(columnDefinition = "TEXT")
    private String routeGeometry;

    // Reporting buffers
    @Column(nullable = false)
    @Builder.Default
    private Integer reportingBufferMinutes = 90;   // 90 domestic / 180 international

    @Column(nullable = false)
    @Builder.Default
    private Integer extraBufferMinutes = 30;

    // Calculated result
    @Column
    private LocalDateTime recommendedDeparture;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private TripStatus status = TripStatus.PLANNED;

    @CreationTimestamp
    @Column(updatable = false)
    private Instant createdAt;

    public enum TripStatus {
        PLANNED,
        RIDE_SCHEDULED,
        COMPLETED,
        CANCELLED
    }
}
