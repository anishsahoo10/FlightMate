# FlightMate

Smart Airport Travel Planning and EV Ride Scheduling Platform.

---

## Phase 1 — Foundation (complete)

- User authentication (register / login)
- JWT session management
- Protected routes & persistent auth state
- Dashboard skeleton UI

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| npm | 9+ |
| Java | 21 |
| Maven | 3.9+ |
| PostgreSQL | 15+ |

---

## Setup

### 1. Database

Create a PostgreSQL database:

```sql
CREATE DATABASE flightmate;
```

Update credentials in `backend/src/main/resources/application.yml` if your username/password differ from the default (`postgres`/`postgres`).

### 2. Backend

```bash
cd backend
mvn spring-boot:run
```

API runs on **http://localhost:8080**

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

UI runs on **http://localhost:5173**

---

## API Endpoints (Phase 1)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, receive JWT |
| GET | `/api/users/me` | Bearer JWT | Get current user profile |

---

## Project Structure

```
FlightMate/
├── frontend/                  # React + Tailwind + Vite
│   └── src/
│       ├── api/               # Axios client + API calls
│       ├── components/        # Reusable UI components
│       ├── pages/             # Login, Register, Dashboard
│       └── store/             # Zustand auth state
│
└── backend/                   # Spring Boot REST API
    └── src/main/java/com/flightmate/
        ├── controller/        # REST controllers
        ├── dto/               # Request / response objects
        ├── entity/            # JPA entities
        ├── exception/         # Global error handling
        ├── repository/        # Spring Data JPA repos
        ├── security/          # JWT filter + Spring Security config
        └── service/           # Business logic
```
