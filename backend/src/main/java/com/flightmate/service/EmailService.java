package com.flightmate.service;

import com.flightmate.entity.RideBooking;
import com.flightmate.entity.Trip;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.time.format.DateTimeFormatter;

/**
 * Sends HTML emails for ride booking confirmations and departure reminders.
 * All sends are @Async so they never block the request thread.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:FlightMate <quantumdreamjumper@gmail.com>}")
    private String fromAddress;

    private static final DateTimeFormatter DT_FMT =
            DateTimeFormatter.ofPattern("EEE, dd MMM yyyy 'at' hh:mm a");
    private static final DateTimeFormatter TIME_FMT =
            DateTimeFormatter.ofPattern("hh:mm a");

    // ── Booking Confirmation ──────────────────────────────────────────────────

    @Async
    public void sendBookingConfirmation(RideBooking booking, String userEmail, String userName) {
        try {
            Trip trip    = booking.getTrip();
            var  ticket  = trip.getTicket();
            var  driver  = booking.getDriver();

            String pickupTime  = booking.getScheduledPickup() != null
                    ? booking.getScheduledPickup().format(DT_FMT) : "—";
            String flightTime  = (ticket.getDepartureDate() != null && ticket.getDepartureTime() != null)
                    ? ticket.getDepartureDate() + " at " + ticket.getDepartureTime().format(TIME_FMT) : "—";

            String html = """
                <html><body style="font-family:sans-serif;color:#1f2937;max-width:600px;margin:auto">
                  <div style="background:#2563eb;padding:24px;border-radius:12px 12px 0 0">
                    <h1 style="color:white;margin:0;font-size:22px">✈️ FlightMate</h1>
                    <p style="color:#bfdbfe;margin:4px 0 0">Your EV ride is confirmed!</p>
                  </div>
                  <div style="background:#f8fafc;padding:24px;border:1px solid #e2e8f0;border-top:none">
                    <p style="font-size:16px">Hi <b>%s</b>,</p>
                    <p>Your EV ride has been booked successfully. Here are your details:</p>

                    <div style="background:white;border-radius:10px;padding:20px;margin:16px 0;border:1px solid #e2e8f0">
                      <table style="width:100%%;border-collapse:collapse">
                        <tr><td style="padding:8px 0;color:#6b7280;font-size:14px">Pickup Time</td>
                            <td style="padding:8px 0;font-weight:bold;text-align:right">%s</td></tr>
                        <tr><td style="padding:8px 0;color:#6b7280;font-size:14px">Pickup Location</td>
                            <td style="padding:8px 0;font-weight:bold;text-align:right">%s</td></tr>
                        <tr><td style="padding:8px 0;color:#6b7280;font-size:14px">Flight</td>
                            <td style="padding:8px 0;font-weight:bold;text-align:right">%s → %s</td></tr>
                        <tr><td style="padding:8px 0;color:#6b7280;font-size:14px">Flight Departs</td>
                            <td style="padding:8px 0;font-weight:bold;text-align:right">%s</td></tr>
                      </table>
                    </div>

                    <div style="background:#eff6ff;border-radius:10px;padding:20px;margin:16px 0">
                      <p style="margin:0 0 12px;font-weight:bold;color:#1d4ed8">Your Driver</p>
                      <table style="width:100%%;border-collapse:collapse">
                        <tr><td style="padding:6px 0;color:#6b7280;font-size:14px">Name</td>
                            <td style="padding:6px 0;font-weight:bold;text-align:right">%s</td></tr>
                        <tr><td style="padding:6px 0;color:#6b7280;font-size:14px">Vehicle</td>
                            <td style="padding:6px 0;text-align:right">%s %s</td></tr>
                        <tr><td style="padding:6px 0;color:#6b7280;font-size:14px">License Plate</td>
                            <td style="padding:6px 0;font-weight:bold;text-align:right;letter-spacing:2px">%s</td></tr>
                        <tr><td style="padding:6px 0;color:#6b7280;font-size:14px">Phone</td>
                            <td style="padding:6px 0;text-align:right">%s</td></tr>
                      </table>
                    </div>

                    <div style="background:#f0fdf4;border:2px solid #86efac;border-radius:10px;padding:20px;text-align:center;margin:16px 0">
                      <p style="margin:0 0 8px;color:#166534;font-weight:bold">🔐 Pickup OTP</p>
                      <p style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#15803d;margin:0">%s</p>
                      <p style="margin:8px 0 0;font-size:13px;color:#166534">Share this OTP with your driver at pickup</p>
                    </div>

                    <p style="font-size:13px;color:#6b7280;margin-top:24px">
                      Have a safe journey! — The FlightMate Team
                    </p>
                  </div>
                </html>
                """.formatted(
                    userName,
                    pickupTime,
                    trip.getPickupAddress(),
                    ticket.getDepartureAirport() != null ? ticket.getDepartureAirport() : "—",
                    ticket.getArrivalAirport()   != null ? ticket.getArrivalAirport()   : "—",
                    flightTime,
                    driver != null ? driver.getName()         : "—",
                    driver != null ? driver.getVehicleColor()  : "",
                    driver != null ? driver.getVehicleModel()  : "—",
                    driver != null ? driver.getLicensePlate()  : "—",
                    driver != null ? driver.getPhone()         : "—",
                    booking.getPickupOtp()
            );

            send(userEmail, "✈️ FlightMate — Your EV Ride is Confirmed!", html);
            log.info("Booking confirmation email sent to {}", userEmail);

        } catch (Exception e) {
            log.error("Failed to send booking confirmation to {}: {}", userEmail, e.getMessage());
        }
    }

    // ── Departure Reminder ────────────────────────────────────────────────────

    @Async
    public void sendDepartureReminder(RideBooking booking, String userEmail, String userName) {
        try {
            Trip trip   = booking.getTrip();
            var  ticket = trip.getTicket();

            String pickupTime = booking.getScheduledPickup() != null
                    ? booking.getScheduledPickup().format(DT_FMT) : "—";

            String html = """
                <html><body style="font-family:sans-serif;color:#1f2937;max-width:600px;margin:auto">
                  <div style="background:#d97706;padding:24px;border-radius:12px 12px 0 0">
                    <h1 style="color:white;margin:0;font-size:22px">⏰ Departure Reminder</h1>
                    <p style="color:#fef3c7;margin:4px 0 0">Your ride is coming up soon!</p>
                  </div>
                  <div style="background:#f8fafc;padding:24px;border:1px solid #e2e8f0;border-top:none">
                    <p style="font-size:16px">Hi <b>%s</b>,</p>
                    <p>This is a reminder that your EV pickup is scheduled soon.</p>

                    <div style="background:#fffbeb;border:2px solid #fcd34d;border-radius:10px;padding:20px;margin:16px 0;text-align:center">
                      <p style="margin:0;color:#92400e;font-size:14px">Your pickup time</p>
                      <p style="font-size:28px;font-weight:bold;color:#b45309;margin:8px 0">%s</p>
                      <p style="margin:0;color:#92400e;font-size:14px">📍 %s</p>
                    </div>

                    <div style="background:white;border-radius:10px;padding:16px;border:1px solid #e2e8f0;margin:16px 0">
                      <p style="margin:0 0 8px;font-weight:bold">Flight Details</p>
                      <p style="margin:0;font-size:14px;color:#6b7280">
                        %s → %s &nbsp;|&nbsp;
                        %s %s at %s
                      </p>
                    </div>

                    <div style="background:#eff6ff;border-radius:10px;padding:16px;margin:16px 0;text-align:center">
                      <p style="margin:0 0 4px;font-size:14px;color:#1d4ed8;font-weight:bold">🔐 Your OTP</p>
                      <p style="font-size:28px;font-weight:bold;letter-spacing:6px;color:#1d4ed8;margin:0">%s</p>
                    </div>

                    <p style="font-size:13px;color:#6b7280">
                      Please be ready at your pickup location. Have a great flight!
                    </p>
                  </div>
                </html>
                """.formatted(
                    userName,
                    pickupTime,
                    trip.getPickupAddress(),
                    ticket.getDepartureAirport() != null ? ticket.getDepartureAirport() : "—",
                    ticket.getArrivalAirport()   != null ? ticket.getArrivalAirport()   : "—",
                    ticket.getFlightNumber() != null ? ticket.getFlightNumber() : "",
                    ticket.getDepartureDate() != null ? ticket.getDepartureDate().toString() : "",
                    ticket.getDepartureTime() != null ? ticket.getDepartureTime().format(TIME_FMT) : "—",
                    booking.getPickupOtp()
            );

            send(userEmail, "⏰ FlightMate — Your Driver is Coming Soon!", html);
            log.info("Departure reminder sent to {}", userEmail);

        } catch (Exception e) {
            log.error("Failed to send departure reminder to {}: {}", userEmail, e.getMessage());
        }
    }

    // ── Internal send helper ──────────────────────────────────────────────────

    private void send(String to, String subject, String htmlBody) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromAddress);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlBody, true);
        mailSender.send(message);
    }
}
