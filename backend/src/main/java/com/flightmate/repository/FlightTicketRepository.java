package com.flightmate.repository;

import com.flightmate.entity.FlightTicket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FlightTicketRepository extends JpaRepository<FlightTicket, Long> {
    List<FlightTicket> findByUserIdOrderByUploadedAtDesc(Long userId);
    Optional<FlightTicket> findByIdAndUserId(Long id, Long userId);
}
