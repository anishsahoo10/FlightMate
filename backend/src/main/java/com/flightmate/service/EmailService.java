package com.flightmate.service;

import com.flightmate.entity.RideBooking;
import com.flightmate.entity.Trip;
import com.resend.Resend;
import com.resend.services.emails.model.CreateEmailOptions;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

/**
 * Sends transactional emails via Resend API.
 * No SMTP, no freemail restrictions, works on Render free tier.
 * Free tier: 3,000 emails/month, 100/day.
 */
@Slf4j
@Service
public class EmailService {

    @Value("${app.resend.api-key:}")
    private String resendApiKey;

    @Value("${app.resend.from:FlightMate <onboarding@resend.dev>}")
    private String fromAddress;

    private static final DateTimeFormatter DT_FMT =
            DateTimeFormatter.ofPattern("EEE, dd MMM yyyy 'at' hh:mm a");
    private static final DateTimeFormatter TIME_FMT =
            DateTimeFormatter.ofPattern("hh:mm a");

    // ── Booking Confirmation ──────────────────────────────────────────────────

    @Async
    public void sendBookingConfirmation(RideBooking booking, String userEmail, String userName) {
        if (resendApiKey == null || resendApiKey.isBlank()) {
            log.warn("RESEND_API_KEY not set — skipping booking confirmation email");
            return;
        }
        try {
            Trip trip   = booking.getTrip();
            var  ticket = trip.getTicket();
            var  driver = booking.getDriver();

            String pickupTime = booking.getScheduledPickup() != null
                    ? booking.getScheduledPickup().format(DT_FMT) : "—";
            String flightTime = (ticket.getDepartureDate() != null && ticket.getDepartureTime() != null)
                    ? ticket.getDepartureDate() + " at " + ticket.getDepartureTime().format(TIME_FMT) : "—";

            String html = """
                <html><body style="font-family:Inter,sans-serif;color:#1f2937;max-width:600px;margin:auto">
                  <div style="background:#111827;padding:24px;border-radius:12px 12px 0 0">
                    <h1 style="color:white;margin:0;font-size:20px;font-weight:700">FlightMate</h1>
                    <p style="color:#9ca3af;margin:4px 0 0;font-size:13px">Your EV ride is confirmed</p>
                  </div>
                  <div style="background:#f9fafb;padding:28px;border:1px solid #e5e7eb;border-top:none">
                    <p style="font-size:15px;margin:0 0 20px">Hi <b>%s</b>,</p>

                    <div style="background:white;border-radius:12px;padding:20px;margin:0 0 16px;border:1px solid #e5e7eb">
                      <table style="width:100%%;border-collapse:collapse;font-size:14px">
                        <tr><td style="padding:8px 0;color:#6b7280">Pickup time</td>
                            <td style="padding:8px 0;font-weight:600;text-align:right">%s</td></tr>
                        <tr style="border-top:1px solid #f3f4f6">
                            <td style="padding:8px 0;color:#6b7280">Pickup from</td>
                            <td style="padding:8px 0;font-weight:600;text-align:right">%s</td></tr>
                        <tr style="border-top:1px solid #f3f4f6">
                            <td style="padding:8px 0;color:#6b7280">Flight</td>
                            <td style="padding:8px 0;font-weight:600;text-align:right">%s → %s</td></tr>
                        <tr style="border-top:1px solid #f3f4f6">
                            <td style="padding:8px 0;color:#6b7280">Flight departs</td>
                            <td style="padding:8px 0;font-weight:600;text-align:right">%s</td></tr>
                      </table>
                    </div>

                    <div style="background:#eff6ff;border-radius:12px;padding:20px;margin:0 0 16px">
                      <p style="margin:0 0 12px;font-weight:700;color:#1d4ed8;font-size:14px">Your Driver</p>
                      <table style="width:100%%;border-collapse:collapse;font-size:14px">
                        <tr><td style="padding:6px 0;color:#6b7280">Name</td>
                            <td style="padding:6px 0;font-weight:600;text-align:right">%s</td></tr>
                        <tr><td style="padding:6px 0;color:#6b7280">Vehicle</td>
                            <td style="padding:6px 0;text-align:right">%s %s</td></tr>
                        <tr><td style="padding:6px 0;color:#6b7280">Plate</td>
                            <td style="padding:6px 0;font-weight:700;text-align:right;letter-spacing:2px">%s</td></tr>
                      </table>
                    </div>

                    <div style="background:#111827;border-radius:12px;padding:24px;text-align:center;margin:0 0 16px">
                      <p style="margin:0 0 8px;color:#9ca3af;font-size:12px;text-transform:uppercase;letter-spacing:2px">Pickup OTP</p>
                      <p style="font-size:42px;font-weight:800;letter-spacing:10px;color:white;margin:0;font-family:monospace">%s</p>
                      <p style="margin:10px 0 0;font-size:12px;color:#6b7280">Show this to your driver at pickup</p>
                    </div>

                    <p style="font-size:12px;color:#9ca3af;text-align:center;margin:0">
                      Safe travels — FlightMate Team
                    </p>
                  </div>
                </html>
                """.formatted(
                    userName, pickupTime,
                    trip.getPickupAddress(),
                    ticket.getDepartureAirport() != null ? ticket.getDepartureAirport() : "—",
                    ticket.getArrivalAirport()   != null ? ticket.getArrivalAirport()   : "—",
                    flightTime,
                    driver != null ? driver.getName()          : "—",
                    driver != null ? driver.getVehicleColor()   : "",
                    driver != null ? driver.getVehicleModel()   : "—",
                    driver != null ? driver.getLicensePlate()   : "—",
                    booking.getPickupOtp()
            );

            send(userEmail, "Your FlightMate EV Ride is Confirmed", html);
            log.info("Booking confirmation sent to {}", userEmail);

        } catch (Exception e) {
            log.error("Failed to send booking confirmation to {}: {}", userEmail, e.getMessage());
        }
    }

    // ── Departure Reminder ────────────────────────────────────────────────────

    @Async
    public void sendDepartureReminder(RideBooking booking, String userEmail, String userName) {
        if (resendApiKey == null || resendApiKey.isBlank()) {
            log.warn("RESEND_API_KEY not set — skipping departure reminder email");
            return;
        }
        try {
            Trip trip   = booking.getTrip();
            var  ticket = trip.getTicket();

            String pickupTime = booking.getScheduledPickup() != null
                    ? booking.getScheduledPickup().format(DT_FMT) : "—";

            String html = """
                <html><body style="font-family:Inter,sans-serif;color:#1f2937;max-width:600px;margin:auto">
                  <div style="background:#92400e;padding:24px;border-radius:12px 12px 0 0">
                    <h1 style="color:white;margin:0;font-size:20px;font-weight:700">FlightMate</h1>
                    <p style="color:#fde68a;margin:4px 0 0;font-size:13px">Departure reminder — your driver is coming soon</p>
                  </div>
                  <div style="background:#f9fafb;padding:28px;border:1px solid #e5e7eb;border-top:none">
                    <p style="font-size:15px;margin:0 0 20px">Hi <b>%s</b>,</p>

                    <div style="background:#fffbeb;border:2px solid #fcd34d;border-radius:12px;padding:24px;text-align:center;margin:0 0 16px">
                      <p style="margin:0;color:#92400e;font-size:13px">Your pickup is at</p>
                      <p style="font-size:28px;font-weight:800;color:#b45309;margin:8px 0">%s</p>
                      <p style="margin:0;color:#92400e;font-size:13px">%s</p>
                    </div>

                    <div style="background:#111827;border-radius:12px;padding:20px;text-align:center;margin:0 0 16px">
                      <p style="margin:0 0 6px;color:#9ca3af;font-size:12px;text-transform:uppercase;letter-spacing:2px">Your OTP</p>
                      <p style="font-size:36px;font-weight:800;letter-spacing:8px;color:white;margin:0;font-family:monospace">%s</p>
                    </div>

                    <div style="background:white;border-radius:12px;padding:16px;border:1px solid #e5e7eb;font-size:14px">
                      <p style="margin:0;color:#6b7280">
                        %s → %s &nbsp;|&nbsp; %s %s at %s
                      </p>
                    </div>

                    <p style="font-size:12px;color:#9ca3af;text-align:center;margin:16px 0 0">
                      Please be ready at your pickup location — FlightMate Team
                    </p>
                  </div>
                </html>
                """.formatted(
                    userName,
                    pickupTime,
                    trip.getPickupAddress(),
                    booking.getPickupOtp(),
                    ticket.getDepartureAirport() != null ? ticket.getDepartureAirport() : "—",
                    ticket.getArrivalAirport()   != null ? ticket.getArrivalAirport()   : "—",
                    ticket.getFlightNumber()      != null ? ticket.getFlightNumber()     : "",
                    ticket.getDepartureDate()     != null ? ticket.getDepartureDate().toString() : "",
                    ticket.getDepartureTime()     != null ? ticket.getDepartureTime().format(TIME_FMT) : "—"
            );

            send(userEmail, "Reminder: Your FlightMate Driver is Coming Soon", html);
            log.info("Departure reminder sent to {}", userEmail);

        } catch (Exception e) {
            log.error("Failed to send departure reminder to {}: {}", userEmail, e.getMessage());
        }
    }

    // ── Internal send via Resend API ──────────────────────────────────────────

    private void send(String to, String subject, String htmlBody) {
        Resend resend = new Resend(resendApiKey);

        CreateEmailOptions params = CreateEmailOptions.builder()
                .from(fromAddress)
                .to(to)
                .subject(subject)
                .html(htmlBody)
                .build();

        resend.emails().send(params);
    }
}
