# Product Requirements Document (PRD)

# FlightMate: Smart Airport Travel Planning and EV Ride Scheduling Platform

## Problem Statement

Frequent business travelers often face uncertainty when planning airport transportation. They must estimate travel time, account for traffic conditions, and determine how early they should leave to reach the airport on time. Existing ride-hailing platforms focus on immediate ride booking rather than proactive journey planning.

FlightMate solves this problem by automatically extracting flight details from uploaded tickets, calculating the optimal departure time based on airport reporting requirements and travel duration, and scheduling EV rides in advance. This reduces travel stress and improves reliability for airport-bound passengers.

---

## Target User

### Primary User

Frequent business travelers who regularly travel by air and require reliable airport transportation.

### User Goals

* Reach the airport on time without stress.
* Avoid manually calculating departure times.
* Schedule transportation in advance.
* Receive reminders and travel updates.
* Use environmentally friendly EV transportation.

### User Frustrations

* Uncertainty about when to leave for the airport.
* Traffic delays causing missed flights.
* Last-minute ride booking issues.
* Lack of integrated flight-aware transportation planning.

---

## Core Features (MVP Only)

### 1. User Authentication

Users can register and log in using email and password. Secure authentication enables personalized ride scheduling and trip history management.

### 2. Flight Ticket Upload & OCR Processing

Users can upload flight tickets in PDF or image format. OCR technology extracts flight number, departure date, departure time, and airport information automatically.

### 3. Smart Airport Journey Planning

The system calculates the recommended departure time by considering flight schedules, airport reporting requirements, estimated travel duration, and configurable buffer times.

### 4. EV Ride Scheduling

Users can schedule premium EV rides based on the recommended departure time. Mock drivers will be assigned automatically for demonstration purposes.

### 5. Notifications & Ride Tracking

Users receive notifications for upcoming trips, ride confirmations, and departure reminders. Ride status can be tracked throughout the journey.

### Nice to Have (Post-MVP)

* Real-time flight tracking
* AI traffic prediction
* Google Login
* Mobile applications
* Dynamic pricing
* Carbon footprint analytics

---

## Out of Scope

The following features will NOT be included in Version 1:

* Multi-city support
* Railway or bus transportation
* Real driver onboarding
* Live flight tracking
* Real payment processing
* Dynamic ride pricing
* Android and iOS native applications
* Ride-sharing functionality
* AI-based demand forecasting

---

## Success Metrics

### KPI 1

At least 90% of uploaded flight tickets are successfully processed and flight details are extracted correctly.

### KPI 2

At least 80% of users successfully complete the airport journey planning workflow from ticket upload to ride scheduling.

### KPI 3

Average ride scheduling completion time remains under 3 minutes from login to booking confirmation.

---

## Technical Assumptions

### Platform

* Web Application
* Responsive Mobile Web

### Frontend

* React.js
* Tailwind CSS

### Backend

* Spring Boot
* REST APIs

### Database

* PostgreSQL

### OCR Processing

* Tesseract OCR

### Authentication

* Email and Password Authentication
* JWT-based Session Management

### Integrations

* Google Maps API (Distance and Travel Time Calculation)
* Mock Payment Gateway (Demo Payments)
* Email Notification Service

### Hosting

* AWS or Render
* PostgreSQL Cloud Database

---

## Open Questions

1. Should users be allowed to manually edit extracted flight information if OCR results are inaccurate?

2. Should departure time calculations use static buffer rules or dynamically adjust based on traffic conditions?

3. What EV vehicle categories should be supported in future versions?

4. Should business travelers be able to save frequent airports and pickup locations?

5. Should the platform eventually support integration with real ride providers and EV fleet operators?

---

## MVP User Flow

User Registration/Login
→ Upload Flight Ticket (PDF/Image)
→ OCR Extracts Flight Details
→ User Confirms Details
→ Enter Pickup Location
→ System Calculates Recommended Departure Time
→ Schedule EV Ride
→ Mock Driver Assignment
→ Ride Confirmation
→ Reminder Notifications
→ Trip Tracking
→ Airport Arrival
→ Trip Completion
