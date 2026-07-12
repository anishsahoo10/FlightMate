package com.flightmate.repository;

import com.flightmate.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    List<Driver> findByIsAvailableTrue();
    Optional<Driver> findFirstByIsAvailableTrue();
}
