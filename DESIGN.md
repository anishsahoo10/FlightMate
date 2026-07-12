# FlightMate — System Design Document

> Smart Airport Travel Planning and EV Ride Scheduling Platform
> Version: 1.0 | Status: In Development

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Requirement Analysis](#2-requirement-analysis)
3. [Application Architecture](#3-application-architecture)
4. [Database Schema](#4-database-schema)
5. [ER Diagram](#5-er-diagram)
6. [User Workflows](#6-user-workflows)
7. [API Design](#7-api-design)
8. [Frontend Structure](#8-frontend-structure)
9. [Phase Implementation Plan](#9-phase-implementation-plan)
10. [Security Design](#10-security-design)

---

## 1. Project Overview

FlightMate solves a real problem for frequent business travelers: the uncertainty and stress of planning airport transportation. Travelers must estimate traffic, account for check-in time, and figure out when to leave — often under time pressure.

**Core value proposition:** Upload your flight ticket → FlightMate extracts the details → calculates when you need to leave → schedules an EV ride automatically.

### Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4 |
| State Management | Zustand (persisted to localStorage) |
| HTTP Client | Axios with JWT interceptor |
| Backend | Spring Boot 3.3, Java 21 |
| Auth | JWT (JJWT 0.12), BCrypt |
| Database | H2 (dev) / PostgreSQL (prod) |
| ORM | Spring Data JPA / Hibernate |
| OCR — PDF | Apache PDFBox 3.0 |
| OCR — Image | Tesseract CLI / OCR.space API |
| Maps | Google Maps API (Phase 3) |
| Hosting | Render / AWS (planned) |

---

## 2. Requirement Analysis

### 2.1 Functional Requirements

#### Must Have (MVP)
- FR-01: User registration with email and password
- FR-02: User login with JWT session management
- FR-03: Upload flight ticket as PDF or image
- FR-04: OCR extraction of flight number, date, time, airports
- FR-05: User can review and correct extracted details
- FR-06: System calculates recommended departure time
- FR-07: User enters pickup location
- FR-08: System schedules EV ride at recommended time
- FR-09: Mock driver assigned automatically
- FR-10: Email notification on ride confirmation
- FR-11: Departure reminder notification
- FR-12: Trip tracking (mock status updates)

#### Nice to Have (Post-MVP)
- FR-13: Real-time flight status tracking
- FR-14: Google login
- FR-15: Saved frequent pickup locations
- FR-16: Dynamic pricing
- FR-17: Mobile apps (iOS / Android)
- FR-18: Carbon footprint analytics

### 2.2 Non-Functional Requirements

- NFR-01: 90%+ OCR extraction success rate on clear ticket images
- NFR-02: End-to-end booking completed in under 3 minutes
- NFR-03: API response time under 2 seconds for all endpoints
- NFR-04: JWT tokens expire after 24 hours
- NFR-05: Passwords hashed with BCrypt (strength 10)
- NFR-06: Mobile-responsive web design
- NFR-07: CORS restricted to known frontend origins

### 2.3 Out of Scope (V1)

- Real driver onboarding and real payment processing
- Live flight tracking
- Multi-city trips
- Railway / bus transportation
- Android and iOS native apps
- AI-based demand forecasting

---

## 3. Application Architecture

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
│                                                                 │
│   React + Vite (localhost:5173)                                 │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│   │  Login/  │  │ Upload   │  │ Confirm  │  │  Dashboard / │  │
│   │ Register │  │  Ticket  │  │  Ticket  │  │  Ride Status │  │
│   └────┬─────┘  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
│        │             │              │                │          │
│        └─────────────┴──────────────┴────────────────┘          │
│                           Axios + JWT Bearer                     │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTP (proxied via Vite)
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                   SPRING BOOT API (localhost:8080)              │
│                                                                 │
│  ┌─────────────┐   ┌──────────────┐   ┌──────────────────────┐ │
│  │ AuthFilter  │   │  Controllers │   │      Services        │ │
│  │ (JWT check) │──▶│  /api/auth   │──▶│  AuthService         │ │
│  └─────────────┘   │  /api/tickets│   │  FlightTicketService │ │
│                    │  /api/trips  │   │  OcrService          │ │
│                    │  /api/rides  │   │  FlightParserService │ │
│                    │  /api/users  │   │  JourneyPlanService  │ │
│                    └──────────────┘   │  RideService         │ │
│                                       └──────────┬───────────┘ │
│                                                  │             │
│  ┌────────────────────────────────────────────────┼──────────┐ │
│  │              External Integrations             │          │ │
│  │  ┌──────────────┐  ┌────────────┐  ┌─────────▼────────┐  │ │
│  │  │ Google Maps  │  │ OCR.space  │  │  H2 / PostgreSQL │  │ │
│  │  │ Distance API │  │    API     │  │    Database      │  │ │
│  │  └──────────────┘  └────────────┘  └──────────────────┘  │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Backend Package Structure

```
com.flightmate/
├── FlightMateApplication.java
├── controller/
│   ├── AuthController.java          # POST /api/auth/register, /login
│   ├── UserController.java          # GET /api/users/me
│   ├── FlightTicketController.java  # POST upload, PUT confirm, GET list
│   ├── TripController.java          # Phase 3 — journey planning
│   └── RideController.java          # Phase 4 — ride scheduling
├── service/
│   ├── AuthService.java
│   ├── OcrService.java              # PDFBox + Tesseract + OCR.space
│   ├── FlightParserService.java     # Regex-based field extraction
│   ├── FlightTicketService.java
│   ├── JourneyPlanService.java      # Phase 3
│   ├── GoogleMapsService.java       # Phase 3
│   └── RideService.java             # Phase 4
├── entity/
│   ├── User.java
│   ├── FlightTicket.java
│   ├── Trip.java                    # Phase 3
│   ├── Driver.java                  # Phase 4
│   └── RideBooking.java             # Phase 4
├── repository/
│   ├── UserRepository.java
│   ├── FlightTicketRepository.java
│   ├── TripRepository.java
│   ├── DriverRepository.java
│   └── RideBookingRepository.java
├── dto/
│   ├── AuthResponse.java
│   ├── RegisterRequest.java
│   ├── LoginRequest.java
│   ├── FlightTicketDto.java
│   ├── ConfirmTicketRequest.java
│   ├── TripPlanDto.java             # Phase 3
│   └── RideBookingDto.java          # Phase 4
├── security/
│   ├── JwtService.java
│   ├── JwtAuthFilter.java
│   └── SecurityConfig.java
└── exception/
    ├── ApiException.java
    └── GlobalExceptionHandler.java
```

---

## 4. Database Schema

### 4.1 Table: `users`

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | BIGSERIAL | PK | Auto-increment primary key |
| full_name | VARCHAR(100) | NOT NULL | User's display name |
| email | VARCHAR(150) | NOT NULL, UNIQUE | Login email |
| password_hash | VARCHAR(255) | NOT NULL | BCrypt hashed password |
| role | VARCHAR(20) | NOT NULL, DEFAULT 'USER' | USER or ADMIN |
| created_at | TIMESTAMPTZ | NOT NULL | Auto-set on insert |
| updated_at | TIMESTAMPTZ | NOT NULL | Auto-updated |

### 4.2 Table: `flight_tickets`

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | BIGSERIAL | PK | Auto-increment primary key |
| user_id | BIGINT | FK → users.id, NOT NULL | Ticket owner |
| flight_number | VARCHAR(20) | | e.g. AI302, 6E456 |
| departure_date | DATE | | Extracted departure date |
| departure_time | TIME | | Extracted departure time |
| departure_airport | VARCHAR(200) | | IATA code e.g. DEL |
| arrival_airport | VARCHAR(200) | | IATA code e.g. BOM |
| flight_type | VARCHAR(15) | | DOMESTIC or INTERNATIONAL |
| raw_ocr_text | TEXT | | Full OCR output for debugging |
| original_file_name | VARCHAR(255) | | Uploaded filename |
| status | VARCHAR(20) | NOT NULL | PENDING_REVIEW / CONFIRMED / PROCESSING_FAILED |
| uploaded_at | TIMESTAMPTZ | NOT NULL | Auto-set on insert |

### 4.3 Table: `trips` (Phase 3)

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | BIGSERIAL | PK | |
| user_id | BIGINT | FK → users.id | Trip owner |
| ticket_id | BIGINT | FK → flight_tickets.id | Associated ticket |
| pickup_location | VARCHAR(500) | NOT NULL | Address entered by user |
| pickup_lat | DECIMAL(10,7) | | Geocoded latitude |
| pickup_lng | DECIMAL(10,7) | | Geocoded longitude |
| travel_time_minutes | INT | | Google Maps estimated travel time |
| reporting_buffer_minutes | INT | | 90 (domestic) or 180 (international) |
| extra_buffer_minutes | INT | DEFAULT 30 | User-configurable extra buffer |
| recommended_departure | TIMESTAMPTZ | | Calculated: flight_time − all buffers |
| status | VARCHAR(20) | NOT NULL | PLANNED / RIDE_SCHEDULED / COMPLETED |
| created_at | TIMESTAMPTZ | | |

### 4.4 Table: `drivers` (Phase 4 — mock seed data)

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | BIGSERIAL | PK | |
| name | VARCHAR(100) | NOT NULL | Driver name |
| vehicle_model | VARCHAR(100) | | e.g. Tesla Model 3 |
| vehicle_color | VARCHAR(50) | | e.g. White |
| license_plate | VARCHAR(20) | UNIQUE | e.g. DL-01-AB-1234 |
| is_available | BOOLEAN | DEFAULT TRUE | Available for assignment |
| rating | DECIMAL(2,1) | DEFAULT 5.0 | Driver rating |

### 4.5 Table: `ride_bookings` (Phase 4)

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | BIGSERIAL | PK | |
| trip_id | BIGINT | FK → trips.id | Associated trip |
| driver_id | BIGINT | FK → drivers.id | Assigned driver |
| scheduled_pickup | TIMESTAMPTZ | NOT NULL | = trip.recommended_departure |
| status | VARCHAR(20) | NOT NULL | ASSIGNED / EN_ROUTE / ARRIVED / COMPLETED / CANCELLED |
| confirmed_at | TIMESTAMPTZ | | When user confirmed booking |
| pickup_otp | VARCHAR(6) | | 6-digit OTP for pickup verification |
| notes | TEXT | | Any special instructions |

### 4.6 Table: `notifications` (Phase 5)

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | BIGSERIAL | PK | |
| user_id | BIGINT | FK → users.id | Recipient |
| ride_booking_id | BIGINT | FK → ride_bookings.id | Related booking |
| type | VARCHAR(50) | | BOOKING_CONFIRMED / DEPARTURE_REMINDER / DRIVER_ASSIGNED |
| message | TEXT | | Notification body |
| sent_at | TIMESTAMPTZ | | When sent |
| is_read | BOOLEAN | DEFAULT FALSE | Read status |

---
