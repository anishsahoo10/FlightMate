package com.flightmate.service;

import com.flightmate.dto.ConfirmTicketRequest;
import com.flightmate.dto.FlightTicketDto;
import com.flightmate.entity.FlightTicket;
import com.flightmate.entity.User;
import com.flightmate.exception.ApiException;
import com.flightmate.repository.FlightTicketRepository;
import com.flightmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class FlightTicketService {

    private final FlightTicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final OcrService ocrService;
    private final FlightParserService parserService;

    private static final List<String> ALLOWED_TYPES = List.of(
            "application/pdf",
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
    );

    private static final long MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

    /**
     * Upload a ticket file, run OCR, parse, and save.
     * Returns the ticket DTO with extracted (unconfirmed) fields.
     */
    @Transactional
    public FlightTicketDto uploadAndProcess(MultipartFile file, String userEmail) {
        // Validate file
        validateFile(file);

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));

        // Run OCR
        String rawText = ocrService.extractText(file);
        log.info("OCR completed for user {}. Text length: {}", userEmail, rawText.length());

        // Parse
        Map<String, Object> parsed = parserService.parse(rawText);

        // Build entity
        FlightTicket ticket = FlightTicket.builder()
                .user(user)
                .rawOcrText(rawText)
                .originalFileName(file.getOriginalFilename())
                .flightNumber((String) parsed.get("flightNumber"))
                .departureDate(parsed.get("departureDate") != null
                        ? (java.time.LocalDate) parsed.get("departureDate") : null)
                .departureTime(parsed.get("departureTime") != null
                        ? (java.time.LocalTime) parsed.get("departureTime") : null)
                .departureAirport((String) parsed.get("departureAirport"))
                .arrivalAirport((String) parsed.get("arrivalAirport"))
                .flightType((String) parsed.get("flightType"))
                .status(rawText.isBlank()
                        ? FlightTicket.TicketStatus.PROCESSING_FAILED
                        : FlightTicket.TicketStatus.PENDING_REVIEW)
                .build();

        ticketRepository.save(ticket);
        return FlightTicketDto.from(ticket);
    }

    /**
     * Confirm / correct the extracted details and mark ticket as CONFIRMED.
     */
    @Transactional
    public FlightTicketDto confirmTicket(Long ticketId, ConfirmTicketRequest req, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));

        FlightTicket ticket = ticketRepository.findByIdAndUserId(ticketId, user.getId())
                .orElseThrow(() -> new ApiException("Ticket not found", HttpStatus.NOT_FOUND));

        ticket.setFlightNumber(req.getFlightNumber().toUpperCase().replaceAll("\\s+", ""));
        ticket.setDepartureDate(req.getDepartureDate());
        ticket.setDepartureTime(req.getDepartureTime());
        ticket.setDepartureAirport(req.getDepartureAirport().toUpperCase());
        ticket.setArrivalAirport(req.getArrivalAirport().toUpperCase());
        ticket.setFlightType(req.getFlightType().toUpperCase());
        ticket.setStatus(FlightTicket.TicketStatus.CONFIRMED);

        ticketRepository.save(ticket);
        return FlightTicketDto.from(ticket);
    }

    /** Get all tickets for the current user. */
    public List<FlightTicketDto> getMyTickets(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));

        return ticketRepository.findByUserIdOrderByUploadedAtDesc(user.getId())
                .stream()
                .map(FlightTicketDto::from)
                .toList();
    }

    /** Get a single ticket by id. */
    public FlightTicketDto getTicket(Long ticketId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));

        FlightTicket ticket = ticketRepository.findByIdAndUserId(ticketId, user.getId())
                .orElseThrow(() -> new ApiException("Ticket not found", HttpStatus.NOT_FOUND));

        return FlightTicketDto.from(ticket);
    }

    // ── Validation ─────────────────────────────────────────────────────────────

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException("No file uploaded", HttpStatus.BAD_REQUEST);
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new ApiException("File too large. Maximum size is 10 MB", HttpStatus.BAD_REQUEST);
        }
        String contentType = file.getContentType();
        // Strip charset suffix e.g. "image/jpeg; charset=utf-8" → "image/jpeg"
        String baseType = contentType != null
                ? contentType.split(";")[0].trim().toLowerCase()
                : "";
        if (!ALLOWED_TYPES.contains(baseType)) {
            throw new ApiException(
                "Unsupported file type '" + baseType + "'. Please upload a PDF or image (JPG, PNG, WebP)",
                HttpStatus.BAD_REQUEST);
        }
    }
}
