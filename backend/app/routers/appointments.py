from datetime import datetime, date, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.security import get_current_user

router = APIRouter(tags=["Appointments & Public Booking"])


# ==========================================
# 1. ENDPOINTS PÚBLICOS (PARA CLIENTES)
# ==========================================

@router.get("/api/public/{slug}", response_model=schemas.PublicBusinessProfile)
def get_public_business_profile(slug: str, db: Session = Depends(get_db)):
    business = (
        db.query(models.Business)
        .filter(models.Business.slug == slug, models.Business.is_active == True)
        .first()
    )
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    professionals = (
        db.query(models.Professional)
        .join(models.Branch)
        .filter(
            models.Branch.business_id == business.id,
            models.Professional.is_active == True,
        )
        .all()
    )

    return {
        "id": business.id,
        "name": business.name,
        "slug": business.slug,
        "category": business.category,
        "phone": business.phone,
        "branches": [b for b in business.branches if b.is_active],
        "services": [s for s in business.services if s.is_active],
        "professionals": professionals,
    }


@router.get("/api/public/{slug}/availability", response_model=schemas.AvailableSlotsResponse)
def get_available_slots(
    slug: str,
    target_date: date = Query(..., description="Fecha a consultar (YYYY-MM-DD)"),
    professional_id: int = Query(...),
    service_id: int = Query(...),
    db: Session = Depends(get_db),
):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    service = (
        db.query(models.Service)
        .filter(models.Service.id == service_id, models.Service.business_id == business.id)
        .first()
    )
    if not service:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")

    # Buscar horario laboral del profesional para ese día de la semana (0=Lunes ... 6=Domingo)
    day_of_week = target_date.weekday()
    schedule = (
        db.query(models.Schedule)
        .filter(
            models.Schedule.professional_id == professional_id,
            models.Schedule.day_of_week == day_of_week,
        )
        .first()
    )
    if not schedule:
        return {
            "date": target_date,
            "professional_id": professional_id,
            "service_duration_minutes": service.duration_minutes,
            "available_slots": [],
        }

    # Citas ya existentes ese día (excluyendo las canceladas)
    day_start = datetime.combine(target_date, datetime.min.time())
    day_end = datetime.combine(target_date, datetime.max.time())

    existing_appointments = (
        db.query(models.Appointment)
        .filter(
            models.Appointment.professional_id == professional_id,
            models.Appointment.start_datetime >= day_start,
            models.Appointment.start_datetime <= day_end,
            models.Appointment.status != models.AppointmentStatus.CANCELLED,
        )
        .all()
    )

    work_start = datetime.combine(target_date, schedule.start_time)
    work_end = datetime.combine(target_date, schedule.end_time)
    break_start = datetime.combine(target_date, schedule.break_start) if schedule.break_start else None
    break_end = datetime.combine(target_date, schedule.break_end) if schedule.break_end else None

    duration = timedelta(minutes=service.duration_minutes)
    step = timedelta(minutes=service.duration_minutes)  # Intervalos según duración del servicio
    slots: List[str] = []
    current_slot = work_start

    while current_slot + duration <= work_end:
        slot_end = current_slot + duration

        # 1. Validar que no se cruce con la hora de almuerzo/descanso
        in_break = False
        if break_start and break_end:
            if current_slot < break_end and slot_end > break_start:
                in_break = True

        # 2. Validar que no se cruce con otra cita ya reservada
        overlaps_appointment = any(
            current_slot < appt.end_datetime and slot_end > appt.start_datetime
            for appt in existing_appointments
        )

        if not in_break and not overlaps_appointment:
            slots.append(current_slot.strftime("%H:%M"))

        current_slot += step

    return {
        "date": target_date,
        "professional_id": professional_id,
        "service_duration_minutes": service.duration_minutes,
        "available_slots": slots,
    }


@router.post("/api/public/{slug}/book", response_model=schemas.AppointmentOut, status_code=status.HTTP_201_CREATED)
def book_public_appointment(
    slug: str,
    payload: schemas.AppointmentCreate,
    db: Session = Depends(get_db),
):
    business = db.query(models.Business).filter(models.Business.slug == slug, models.Business.is_active == True).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    service = (
        db.query(models.Service)
        .filter(models.Service.id == payload.service_id, models.Service.business_id == business.id)
        .first()
    )
    if not service:
        raise HTTPException(status_code=404, detail="Servicio inválido")

    # Quitar información de zona horaria si viene con 'Z' para comparar consistentemente
    start_dt = payload.start_datetime.replace(tzinfo=None)
    end_dt = start_dt + timedelta(minutes=service.duration_minutes)

    # Doble verificación anti-solapamiento (evita reservas duplicadas al mismo segundo)
    conflict = (
        db.query(models.Appointment)
        .filter(
            models.Appointment.professional_id == payload.professional_id,
            models.Appointment.status != models.AppointmentStatus.CANCELLED,
            models.Appointment.start_datetime < end_dt,
            models.Appointment.end_datetime > start_dt,
        )
        .first()
    )
    if conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ese horario acaba de ser reservado por otro cliente. Por favor elige otro.",
        )

    appointment = models.Appointment(
        business_id=business.id,
        branch_id=payload.branch_id,
        service_id=payload.service_id,
        professional_id=payload.professional_id,
        client_name=payload.client_name,
        client_email=payload.client_email,
        client_phone=payload.client_phone,
        start_datetime=start_dt,
        end_datetime=end_dt,
        notes=payload.notes,
        status=models.AppointmentStatus.CONFIRMED,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    return appointment


# ==========================================
# 2. ENDPOINTS PRIVADOS (DASHBOARD DEL NEGOCIO)
# ==========================================

@router.get("/api/manage/appointments", response_model=List[schemas.AppointmentOut])
def list_business_appointments(
    target_date: Optional[date] = Query(None, description="Filtrar por fecha (YYYY-MM-DD)"),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if not current_user.business_id:
        raise HTTPException(status_code=403, detail="Usuario sin negocio asociado")

    query = db.query(models.Appointment).filter(
        models.Appointment.business_id == current_user.business_id
    )

    if target_date:
        day_start = datetime.combine(target_date, datetime.min.time())
        day_end = datetime.combine(target_date, datetime.max.time())
        query = query.filter(
            models.Appointment.start_datetime >= day_start,
            models.Appointment.start_datetime <= day_end,
        )

    return query.order_by(models.Appointment.start_datetime.asc()).all()


@router.patch("/api/manage/appointments/{appointment_id}/status", response_model=schemas.AppointmentOut)
def update_appointment_status(
    appointment_id: int,
    payload: schemas.AppointmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    appointment = (
        db.query(models.Appointment)
        .filter(
            models.Appointment.id == appointment_id,
            models.Appointment.business_id == current_user.business_id,
        )
        .first()
    )
    if not appointment:
        raise HTTPException(status_code=404, detail="Cita no encontrada")

    appointment.status = payload.status
    db.commit()
    db.refresh(appointment)
    return appointment