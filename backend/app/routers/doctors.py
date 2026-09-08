from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas, auth
from app.database import get_db

router = APIRouter(prefix="/doctors", tags=["doctors"])


@router.get("", response_model=list[schemas.DoctorOut])
def list_doctors(db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    return db.query(models.Doctor).order_by(models.Doctor.name).all()


@router.post("", response_model=schemas.DoctorOut, status_code=201)
def create_doctor(
    payload: schemas.DoctorCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(auth.get_current_staff),
):
    doctor = models.Doctor(name=payload.name, department=payload.department)
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    return doctor


@router.delete("/{doctor_id}", status_code=204)
def delete_doctor(doctor_id: int, db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_staff)):
    doctor = db.get(models.Doctor, doctor_id)
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    db.delete(doctor)
    db.commit()
