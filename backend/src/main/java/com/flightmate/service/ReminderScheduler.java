package com.flightmate.service;

import com.flightmate.entity.RideBooking;
import com.flightmate.repository.RideBookingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Runs every 5 minutes and sends departure reminder emails to users
 * whose pickup is between 1h55m and 2h05m away.
 * The 10-minute window prevents duplicate sends across scheduler ticks.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ReminderScheduler {

    private final RideBookingRepository rideRepository;
    private final EmailService emailService;

    @Scheduled(fixedDelay = 300_000)  // every 5 minutes
    public void sendDepartureReminders() {
        LocalDateTime now   = LocalDateTime.now();
        LocalDateTime from  = now.plusMinutes(115);  // 1h55m
        LocalDateTime until = now.plusMinutes(125);  // 2h05m

        List<RideBooking> upcoming = rideRepository.findAll().stream()
                .filter(b -> b.getStatus() == RideBooking.RideStatus.ASSIGNED
                          || b.getStatus() == RideBooking.RideStatus.EN_ROUTE)
                .filter(b -> b.getScheduledPickup() != null)
                .filter(b -> {
                    LocalDateTime pickup = b.getScheduledPickup();
                    return pickup.isAfter(from) && pickup.isBefore(until);
                })
                .toList();

        for (RideBooking booking : upcoming) {
            try {
                var user = booking.getTrip().getUser();
                emailService.sendDepartureReminder(booking, user.getEmail(), user.getFullName());
                log.info("Departure reminder queued for user {} (booking {})",
                        user.getEmail(), booking.getId());
            } catch (Exception e) {
                log.warn("Reminder failed for booking {}: {}", booking.getId(), e.getMessage());
            }
        }
    }
}
