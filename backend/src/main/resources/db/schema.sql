-- FlightMate Database Schema
-- For PostgreSQL. H2 uses Hibernate ddl-auto=create-drop so this file
-- is only needed when switching to the postgres profile.

CREATE TABLE IF NOT EXISTS users (
    id            BIGSERIAL    PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'USER',
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS flight_tickets (
    id                BIGSERIAL    PRIMARY KEY,
    user_id           BIGINT       NOT NULL REFERENCES users(id),
    flight_number     VARCHAR(20),
    departure_date    DATE,
    departure_time    TIME,
    departure_airport VARCHAR(200),
    arrival_airport   VARCHAR(200),
    flight_type       VARCHAR(15),
    raw_ocr_text      TEXT,
    original_file_name VARCHAR(255),
    status            VARCHAR(20)  NOT NULL DEFAULT 'PENDING_REVIEW',
    uploaded_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_tickets_user ON flight_tickets(user_id);

CREATE TABLE IF NOT EXISTS trips (
    id                       BIGSERIAL    PRIMARY KEY,
    user_id                  BIGINT       NOT NULL REFERENCES users(id),
    ticket_id                BIGINT       NOT NULL UNIQUE REFERENCES flight_tickets(id),
    pickup_address           VARCHAR(500) NOT NULL,
    pickup_lat               DECIMAL(10,7),
    pickup_lng               DECIMAL(10,7),
    travel_time_minutes      INT,
    distance_km              DECIMAL(8,2),
    travel_time_estimated    BOOLEAN      DEFAULT FALSE,
    route_geometry           TEXT,
    reporting_buffer_minutes INT          NOT NULL DEFAULT 90,
    extra_buffer_minutes     INT          NOT NULL DEFAULT 30,
    recommended_departure    TIMESTAMP,
    status                   VARCHAR(20)  NOT NULL DEFAULT 'PLANNED',
    created_at               TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_trips_user ON trips(user_id);

CREATE TABLE IF NOT EXISTS drivers (
    id             BIGSERIAL    PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    vehicle_model  VARCHAR(100),
    vehicle_color  VARCHAR(50),
    license_plate  VARCHAR(20)  UNIQUE,
    is_available   BOOLEAN      DEFAULT TRUE,
    rating         DECIMAL(2,1) DEFAULT 5.0
);

CREATE TABLE IF NOT EXISTS ride_bookings (
    id               BIGSERIAL   PRIMARY KEY,
    trip_id          BIGINT      NOT NULL REFERENCES trips(id),
    driver_id        BIGINT      REFERENCES drivers(id),
    scheduled_pickup TIMESTAMPTZ NOT NULL,
    status           VARCHAR(20) NOT NULL DEFAULT 'ASSIGNED',
    confirmed_at     TIMESTAMPTZ,
    pickup_otp       VARCHAR(6),
    notes            TEXT
);
CREATE INDEX IF NOT EXISTS idx_rides_trip ON ride_bookings(trip_id);
