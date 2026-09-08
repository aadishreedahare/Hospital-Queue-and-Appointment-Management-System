from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app import models, schemas, auth
from app.database import get_db
from app.routers.appointments import _out

router = APIRouter(prefix="/queue", tags=["queue"])


@router.get("/{doctor_id}", response_model=list[schemas.AppointmentOut])
def get_queue(
    doctor_id: int,
    for_date: date = Query(default_factory=date.today, alias="date"),
    db: Session = Depends(get_db),
    _: models.User = Depends(auth.get_current_staff),
):
    doctor = db.get(models.Doctor, doctor_id)
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    appts = (
        db.query(models.Appointment)
        .filter(models.Appointment.doctor_id == doctor_id, models.Appointment.appointment_date == for_date)
        .order_by(models.Appointment.token_number)
        .all()
    )
    return [_out(db, a) for a in appts]


@router.patch("/{appointment_id}/status", response_model=schemas.AppointmentOut)
def update_status(
    appointment_id: int,
    payload: schemas.AppointmentStatusUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(auth.get_current_staff),
):
    appt = db.get(models.Appointment, appointment_id)
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    appt.status = payload.status
    db.commit()
    db.refresh(appt)
    return _out(db, appt)
