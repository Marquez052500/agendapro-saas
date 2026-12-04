from datetime import datetime, time, date
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field
from app.models import UserRole, AppointmentStatus


# --- AUTH & ONBOARDING ---
class BusinessRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)
    business_name: str = Field(..., min_length=2, max_length=120)
    category: str = Field(..., min_length=2, max_length=80)
    phone: Optional[str] = None
    branch_name: str = Field(default="Sede Principal", max_length=120)
    address: str = Field(..., min_length=3, max_length=255)
    city: str = Field(..., min_length=2, max_length=80)


class BusinessOut(BaseModel):
    id: int
    name: str
    slug: str
    category: str
    phone: Optional[str]

    class Config:
        from_attributes = True


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: UserRole
    business_id: Optional[int]
    created_at: datetime
    business: Optional[BusinessOut] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- SEDES (BRANCHES) ---
class BranchCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    address: str = Field(..., min_length=3, max_length=255)
    city: str = Field(..., min_length=2, max_length=80)


class BranchOut(BaseModel):
    id: int
    business_id: int
    name: str
    address: str
    city: str
    is_active: bool

    class Config:
        from_attributes = True


# --- SERVICIOS (SERVICES) ---
class ServiceCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    description: Optional[str] = None
    duration_minutes: int = Field(default=30, ge=5, le=480)
    price: Decimal = Field(..., ge=0)


class ServiceOut(BaseModel):
    id: int
    business_id: int
    name: str
    description: Optional[str]
    duration_minutes: int
    price: Decimal
    is_active: bool

    class Config:
        from_attributes = True


# --- PROFESIONALES Y HORARIOS ---
class ScheduleCreate(BaseModel):
    day_of_week: int = Field(..., ge=0, le=6)
    start_time: time
    end_time: time
    break_start: Optional[time] = None
    break_end: Optional[time] = None


class ScheduleOut(ScheduleCreate):
    id: int
    professional_id: int

    class Config:
        from_attributes = True


class ProfessionalCreate(BaseModel):
    branch_id: int
    display_name: str = Field(..., min_length=2, max_length=120)
    specialty: Optional[str] = None


class ProfessionalOut(BaseModel):
    id: int
    branch_id: int
    display_name: str
    specialty: Optional[str]
    is_active: bool
    schedules: List[ScheduleOut] = []

    class Config:
        from_attributes = True


# --- PORTAL PÚBLICO Y CITAS (APPOINTMENTS) ---
class PublicBusinessProfile(BaseModel):
    id: int
    name: str
    slug: str
    category: str
    phone: Optional[str]
    branches: List[BranchOut]
    services: List[ServiceOut]
    professionals: List[ProfessionalOut]


class AvailableSlotsResponse(BaseModel):
    date: date
    professional_id: int
    service_duration_minutes: int
    available_slots: List[str]


class AppointmentCreate(BaseModel):
    branch_id: int
    service_id: int
    professional_id: int
    client_name: str = Field(..., min_length=2, max_length=120)
    client_email: EmailStr
    client_phone: str = Field(..., min_length=5, max_length=30)
    start_datetime: datetime
    notes: Optional[str] = None


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus


class AppointmentOut(BaseModel):
    id: int
    business_id: int
    branch_id: int
    service_id: int
    professional_id: int
    client_name: str
    client_email: str
    client_phone: str
    start_datetime: datetime
    end_datetime: datetime
    status: AppointmentStatus
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True