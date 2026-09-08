from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine, SessionLocal
from app import models
from app.config import settings
from app.routers import auth_router, doctors, appointments, queue

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Hospital Queue & Appointment Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(queue.router)

DEFAULT_DOCTORS = [
    ("Dr. Aisha Verma", "General Medicine"),
    ("Dr. Rohan Kapoor", "Cardiology"),
    ("Dr. Meera Iyer", "Pediatrics"),
    ("Dr. Sanjay Nair", "Orthopedics"),
]


@app.on_event("startup")
def seed_doctors():
    """Seed a handful of demo doctors on first run so the app is usable out of the box."""
    db: Session = SessionLocal()
    try:
        if db.query(models.Doctor).count() == 0:
            for name, department in DEFAULT_DOCTORS:
                db.add(models.Doctor(name=name, department=department))
            db.commit()
    finally:
        db.close()


@app.get("/")
def health():
    return {"status": "ok", "service": "hospital-queue-api"}
