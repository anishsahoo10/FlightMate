package com.flightmate.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "drivers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 100)
    private String vehicleModel;

    @Column(length = 50)
    private String vehicleColor;

    @Column(unique = true, length = 20)
    private String licensePlate;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isAvailable = true;

    @Column
    @Builder.Default
    private Double rating = 5.0;

    @Column(length = 20)
    private String phone;
}
