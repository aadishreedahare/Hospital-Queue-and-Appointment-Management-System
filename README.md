# QueueCare — Hospital Queue & Appointment Management System

A full-stack web app that lets patients book doctor appointments and track their live queue
position, while hospital staff manage each doctor's queue for the day. Built as a portfolio
project.

## Features

- **Auth**: register/login with JWT, passwords hashed with bcrypt
- **Roles**: the first person to register becomes hospital **staff** automatically; everyone
  else registers as a **patient**
- **Book appointments**: patients pick a doctor, date, and time slot; each booking gets an
  auto-incrementing **token number** for that doctor/day
- **Live queue position**: a patient's "My Appointments" page shows how many people are ahead
  of them for that doctor/day, computed from everyone still `waiting`/`in_progress` with a
  lower token number
- **Staff queue view**: staff pick a doctor and date to see the full queue in token order, and
  move each appointment through `waiting → in_progress → completed` (or cancel it)
- **Seeded doctors**: four demo doctors across departments are created automatically on first
  run so the app is usable immediately

## Tech stack

| Layer    | Choice                                                                 |
|----------|-------------------------------------------------------------------------|
| Frontend | React 18 (Vite), React Router, Tailwind CSS, Axios                     |
| Backend  | FastAPI, SQLAlchemy 2.0, Pydantic v2, python-jose (JWT), passlib (bcrypt) |
| Database | SQLite by default (zero setup) — swap `DATABASE_URL` for Postgres/MySQL in production |

## Project structure

```
hospital-queue/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, router registration, CORS, doctor seeding
│   │   ├── models.py        # SQLAlchemy models (User, Doctor, Appointment)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── auth.py          # password hashing, JWT issue/verify
│   │   ├── config.py        # settings (env-driven)
│   │   ├── database.py      # engine/session setup
│   │   └── routers/         # auth, doctors, appointments, queue
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/client.js         # axios instance + auth header injection
│   │   ├── context/AuthContext.jsx
│   │   ├── components/           # Navbar, ProtectedRoute
│   │   └── pages/                # Login, Register, BookAppointment, MyAppointments, StaffQueue
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Running locally

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # edit SECRET_KEY for anything beyond local demos
uvicorn app.main:app --reload
```

The API is now at `http://localhost:8000` (interactive docs at `/docs`). A SQLite file
(`hospital.db`) is created automatically on first run, along with four demo doctors.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env            # defaults to http://localhost:8000, edit if needed
npm run dev
```

Open `http://localhost:5173`. Register an account — the **first user to register becomes
staff** automatically, so you'll immediately see the "Staff Queue" link in the navbar.

### With Docker

```bash
docker compose up --build
```

Backend on `:8000`, frontend on `:5173`.

## How it works

- **Booking**: `POST /appointments` finds the current highest token number for that doctor on
  that date and assigns `+1`, so each doctor/day has its own independent token sequence
  starting at 1.
- **Live queue position**: computed on read (`GET /appointments/me`, `GET /queue/{doctor_id}`)
  by counting appointments for the same doctor/day with a lower token number that are still
  `waiting` or `in_progress` — no separate "position" column to keep in sync.
- **Access control**: booking/viewing your own appointments only needs a logged-in patient;
  managing the queue (`/queue/*`, creating/deleting doctors) requires the `staff` role.

## Notes on this build

This project was scaffolded and written in a sandboxed environment without package-registry
network access, so `pip install` / `npm install` could not be executed live here. Every Python
file was verified to compile (`python3 -m py_compile`), and every frontend file was verified
with `esbuild` (full JSX parse + local-import resolution) and ESLint. Please run `npm run build`
and try the app locally after installing dependencies to confirm before relying on this for an
interview demo.

## Ideas for extending this further

- Postgres + Alembic migrations for a production-shaped setup
- SMS/email notifications when a patient's turn is close
- Doctor-specific working hours and slot availability (rather than a fixed slot list)
- Admin dashboard with daily stats (patients seen, average wait time, no-show rate)
