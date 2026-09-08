from datetime import datetime, date as date_type

from pydantic import BaseModel, EmailStr, ConfigDict

from app.models import Role, AppointmentStatus


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    phone: str
    role: Role
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class DoctorCreate(BaseModel):
    name: str
    department: str


class DoctorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    department: str


class AppointmentCreate(BaseModel):
    doctor_id: int
    appointment_date: date_type
    time_slot: str
    reason: str | None = None


class AppointmentOut(BaseModel):
    id: int
    doctor_id: int
    doctor_name: str
    department: str
    patient_id: int
    patient_name: str
    appointment_date: date_type
    time_slot: str
    token_number: int
    status: AppointmentStatus
    reason: str | None
    queue_position: int | None = None
    created_at: datetime


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus
