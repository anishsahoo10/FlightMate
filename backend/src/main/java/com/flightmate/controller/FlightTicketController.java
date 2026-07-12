package com.flightmate.controller;

import com.flightmate.dto.ConfirmTicketRequest;
import com.flightmate.dto.FlightTicketDto;
import com.flightmate.service.FlightTicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class FlightTicketController {

    private final FlightTicketService ticketService;

    /**
     * POST /api/tickets/upload
     * Multipart: file (PDF or image)
     * Returns: FlightTicketDto with OCR-extracted fields (status = PENDING_REVIEW)
     */
    @PostMapping("/upload")
    public ResponseEntity<FlightTicketDto> upload(
            @RequestParam("file") MultipartFile file,
            Authentication auth) {

        FlightTicketDto dto = ticketService.uploadAndProcess(file, auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    /**
     * PUT /api/tickets/{id}/confirm
     * Body: ConfirmTicketRequest (user-corrected flight details)
     * Returns: FlightTicketDto with status = CONFIRMED
     */
    @PutMapping("/{id}/confirm")
    public ResponseEntity<FlightTicketDto> confirm(
            @PathVariable Long id,
            @Valid @RequestBody ConfirmTicketRequest request,
            Authentication auth) {

        FlightTicketDto dto = ticketService.confirmTicket(id, request, auth.getName());
        return ResponseEntity.ok(dto);
    }

    /**
     * GET /api/tickets
     * Returns all tickets for the current user.
     */
    @GetMapping
    public ResponseEntity<List<FlightTicketDto>> list(Authentication auth) {
        return ResponseEntity.ok(ticketService.getMyTickets(auth.getName()));
    }

    /**
     * GET /api/tickets/{id}
     * Returns a single ticket.
     */
    @GetMapping("/{id}")
    public ResponseEntity<FlightTicketDto> get(
            @PathVariable Long id,
            Authentication auth) {

        return ResponseEntity.ok(ticketService.getTicket(id, auth.getName()));
    }
}
