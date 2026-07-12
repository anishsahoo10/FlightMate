package com.flightmate.config;

import com.flightmate.entity.Driver;
import com.flightmate.repository.DriverRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds mock EV drivers on startup if none exist.
 * Runs every startup — safe because it checks count first.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final DriverRepository driverRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (driverRepository.count() > 0) return;

        List<Driver> drivers = List.of(
            Driver.builder().name("Arjun Sharma").vehicleModel("Tesla Model 3")
                .vehicleColor("White").licensePlate("DL-01-EV-1001")
                .rating(4.9).phone("+91-98100-11001").build(),
            Driver.builder().name("Priya Nair").vehicleModel("Tata Nexon EV")
                .vehicleColor("Blue").licensePlate("MH-02-EV-2002")
                .rating(4.8).phone("+91-98200-22002").build(),
            Driver.builder().name("Rahul Verma").vehicleModel("MG ZS EV")
                .vehicleColor("Red").licensePlate("KA-03-EV-3003")
                .rating(4.7).phone("+91-98300-33003").build(),
            Driver.builder().name("Sneha Reddy").vehicleModel("Hyundai Kona Electric")
                .vehicleColor("Silver").licensePlate("TN-04-EV-4004")
                .rating(4.9).phone("+91-98400-44004").build(),
            Driver.builder().name("Vikram Singh").vehicleModel("Tesla Model Y")
                .vehicleColor("Black").licensePlate("DL-05-EV-5005")
                .rating(5.0).phone("+91-98500-55005").build(),
            Driver.builder().name("Ananya Pillai").vehicleModel("Tata Tigor EV")
                .vehicleColor("Grey").licensePlate("KL-06-EV-6006")
                .rating(4.6).phone("+91-98600-66006").build()
        );

        driverRepository.saveAll(drivers);
        log.info("Seeded {} mock EV drivers", drivers.size());
    }
}
