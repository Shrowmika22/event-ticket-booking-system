# Event Ticket Booking System

A full-stack event discovery and ticket reservation platform built with FastAPI, SQLAlchemy, SQLite, React, Vite, Tailwind CSS, JWT, and role-based authorization.

## Overview

Users can register, sign in, search upcoming events, view availability, reserve tickets, and cancel eligible bookings. Administrators can create, update, delete, and manage event listings.

## Features

- JWT login and bcrypt password hashing
- Public registration and protected admin-only management
- Upcoming event listing and multi-filter search
- Atomic seat deduction and cancellation restoration
- Booking ownership checks and past-event restrictions
- Responsive navy/purple React interface
- Isolated temporary SQLite backend tests
- API documentation through FastAPI OpenAPI

## Technology Stack

Backend: Python 3.11+, FastAPI, SQLAlchemy 2, SQLite, Pydantic, python-jose, passlib.

Frontend: React, Vite, Tailwind CSS, Axios, React Router, Lucide React, Vitest, Testing Library.

## Project Structure

```text
event-ticket-booking/
├── backend/app/
│   ├── routes/       Authentication, events, and bookings
│   ├── services/     Reserved for domain services
│   ├── auth.py
│   ├── database.py
│   ├── dependencies.py
│   ├── models.py
│   └── schemas.py
├── backend/tests/
├── frontend/src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   └── test/
├── prompts/
├── screenshots/
└── docker-compose.yml
```

## Database Schema

- `users`: id, email, name, password_hash, role, created_at
- `events`: id, event_code, name, venue, category, event_date, ticket_price, available_seats, description, created_at
- `bookings`: id, user_id, event_id, ticket_count, total_price, booking_date, status

Foreign keys use cascading deletion. Event codes and user emails are unique. The database is persisted as `backend/event_booking.db`.

## API

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/events` | Public |
| GET | `/api/events/search` | Public |
| GET | `/api/events/{id}` | Public |
| POST | `/api/events` | Admin |
| PUT | `/api/events/{id}` | Admin |
| DELETE | `/api/events/{id}` | Admin |
| POST | `/api/events/{id}/book` | Authenticated |
| GET | `/api/bookings/me` | Authenticated |
| POST | `/api/bookings/{id}/cancel` | Booking owner |

Search supports `name`, `venue`, `category`, `date_from`, `date_to`, `min_price`, and `max_price`.

Swagger documentation: `http://127.0.0.1:8000/docs`

## Setup

### Backend

```powershell
cd event-ticket-booking/backend
python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Before production use, set a long random `JWT_SECRET` and a strong `INITIAL_ADMIN_PASSWORD` in `.env`. Public registration always creates role `user`; the initial admin is bootstrapped only from environment settings at startup.

### Frontend

```powershell
cd event-ticket-booking/frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Docker

```powershell
docker compose up --build
```

## Testing

Backend:

```powershell
cd event-ticket-booking/backend
.\\.venv\\Scripts\\python.exe -m pytest -q --cov=app --cov-report=term-missing
```

Actual backend result from this workspace: **19 passed**, **94% statement coverage**.

Frontend:

```powershell
cd event-ticket-booking/frontend
npm test
npm run test:coverage
npm run build
```

Actual frontend result: **5 tests passed** across 2 test files.

Frontend coverage: **25.48% statements**, **52.94% branches**, **43.33% functions**, and **25.48% lines**. `EventsPage.jsx` reached 98.11% statements and `BookingsPage.jsx` reached 95%.

Frontend production build: **passed**; Vite generated `dist/` successfully.

## Verification Status

Backend dependencies installed and the backend test suite passed.

The frontend result can be verified with the commands above after Node.js is available on the user's PATH. A portable Node.js download was attempted for this workspace.

## Screenshots

Add application screenshots to `screenshots/` after running the frontend:

- `home.png`
- `events.png`
- `event-detail.png`
- `bookings.png`
- `admin.png`

## Security

- Bcrypt password hashes are never returned
- JWT bearer authentication
- Public registration cannot assign admin role
- Ownership and role authorization checks
- Pydantic validation and SQLAlchemy ORM parameterization
- Configurable CORS origins
- Seat updates and booking/cancellation changes commit transactionally

## My AI Usage

AI tool: GitHub Copilot / Copilot SDK in VS Code.

Tasks assisted: project architecture, FastAPI implementation, React UI, tests, configuration, README, Docker setup, dependency installation, and verification.

How it was reviewed: generated code was inspected, backend tests were run against a temporary SQLite database, and a real coverage report was produced. API behavior and data models were verified through FastAPI TestClient tests.

Manual modifications: not tracked separately in this new workspace. The user should record any manual edits in this section before submission.

Reflection: AI assistance accelerated scaffolding and test implementation while retaining the need for human review of security behavior, configuration, UI, and integration.

Original chat exports are not available to this session. Manual exports must be added to `prompts/`; add exact original files without rewriting or fabricating them. Screenshots also remain manual tasks.

## Future Improvements

- PostgreSQL support for production deployments
- Redis-backed rate limiting
- Payment provider integration
- Real-time seat updates
- Ticket QR codes and email delivery
- Expanded audit logging and admin analytics
