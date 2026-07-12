package com.flightmate.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Quick smoke-test endpoint — verifies Gmail SMTP is configured correctly.
 * Sends a plain test email to the configured sender address.
 *
 * Usage: GET /api/test/email  (protected — must be logged in)
 * Remove this controller before deploying to production.
 */
@Slf4j
@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestEmailController {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String mailUsername;

    @GetMapping("/email")
    public ResponseEntity<Map<String, String>> testEmail() {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailUsername);
            message.setTo(mailUsername);
            message.setSubject("✅ FlightMate — SMTP Test");
            message.setText("Gmail SMTP is working correctly for FlightMate!");
            mailSender.send(message);
            log.info("Test email sent to {}", mailUsername);
            return ResponseEntity.ok(Map.of("status", "sent", "to", mailUsername));
        } catch (Exception e) {
            log.error("Test email failed: {}", e.getMessage());
            return ResponseEntity.internalServerError()
                    .body(Map.of("status", "failed", "error", e.getMessage()));
        }
    }
}
