from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app import models, schemas, auth
from app.database import get_db

router = APIRouter(prefix="/appointments", tags=["appointments"])


def _out(db: Session, appt: models.Appointment) -> schemas.AppointmentOut:
    """Build the API-facing appointment shape, including a computed live queue position."""
    queue_position = None
    if appt.status in (models.AppointmentStatus.waiting, models.AppointmentStatus.in_progress):
        ahead = (
            db.query(func.count(models.Appointment.id))
            .filter(
                models.Appointment.doctor_id == appt.doctor_id,
                models.Appointment.appointment_date == appt.appointment_date,
                models.Appointment.token_number < appt.token_number,
                models.Appointment.status.in_(
                    [models.AppointmentStatus.waiting, models.AppointmentStatus.in_progress]
                ),
            )
            .scalar()
        )
        queue_position = ahead + 1

    return schemas.AppointmentOut(
        id=appt.id,
        doctor_id=appt.doctor_id,
        doctor_name=appt.doctor.name,
        department=appt.doctor.department,
        patient_id=appt.patient_id,
        patient_name=appt.patient.name,
        appointment_date=appt.appointment_date,
        time_slot=appt.time_slot,
        token_number=appt.token_number,
        status=appt.status,
        reason=appt.reason,
        queue_position=queue_position,
        created_at=appt.created_at,
    )


@router.post("", response_model=schemas.AppointmentOut, status_code=201)
def book_appointment(
    payload: schemas.AppointmentCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    doctor = db.get(models.Doctor, payload.doctor_id)
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    max_token = (
        db.query(func.max(models.Appointment.token_number))
        .filter(
            models.Appointment.doctor_id == payload.doctor_id,
            models.Appointment.appointment_date == payload.appointment_date,
        )
        .scalar()
    )

    appt = models.Appointment(
        patient_id=user.id,
        doctor_id=payload.doctor_id,
        appointment_date=payload.appointment_date,
        time_slot=payload.time_slot,
        token_number=(max_token or 0) + 1,
        reason=payload.reason,
    )
    db.add(appt)
    db.commit()
    db.refresh(appt)
    return _out(db, appt)


@router.get("/me", response_model=list[schemas.AppointmentOut])
def my_appointments(db: Session = Depends(get_db), user: models.User = Depends(auth.get_current_user)):
    appts = (
        db.query(models.Appointment)
        .filter(models.Appointment.patient_id == user.id)
        .order_by(models.Appointment.appointment_date.desc(), models.Appointment.token_number)
        .all()
    )
    return [_out(db, a) for a in appts]


@router.delete("/{appointment_id}", status_code=204)
def cancel_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    appt = db.get(models.Appointment, appointment_id)
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    if appt.patient_id != user.id and user.role != models.Role.staff:
        raise HTTPException(status_code=403, detail="Not allowed")

    appt.status = models.AppointmentStatus.cancelled
    db.commit()
