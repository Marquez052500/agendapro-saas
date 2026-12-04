from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.security import get_current_user

router = APIRouter(prefix="/api/manage", tags=["Business Management"])


def require_business_owner_or_staff(user: models.User) -> int:
    if not user.business_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El usuario no está asociado a ningún negocio",
        )
    return user.business_id


# --- SEDES ---
@router.get("/branches", response_model=List[schemas.BranchOut])
def list_branches(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    business_id = require_business_owner_or_staff(current_user)
    return db.query(models.Branch).filter(models.Branch.business_id == business_id).all()


@router.post("/branches", response_model=schemas.BranchOut, status_code=status.HTTP_201_CREATED)
def create_branch(
    payload: schemas.BranchCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    business_id = require_business_owner_or_staff(current_user)
    branch = models.Branch(business_id=business_id, **payload.model_dump())
    db.add(branch)
    db.commit()
    db.refresh(branch)
    return branch


# --- SERVICIOS ---
@router.get("/services", response_model=List[schemas.ServiceOut])
def list_services(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    business_id = require_business_owner_or_staff(current_user)
    return db.query(models.Service).filter(models.Service.business_id == business_id).all()


@router.post("/services", response_model=schemas.ServiceOut, status_code=status.HTTP_201_CREATED)
def create_service(
    payload: schemas.ServiceCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    business_id = require_business_owner_or_staff(current_user)
    service = models.Service(business_id=business_id, **payload.model_dump())
    db.add(service)
    db.commit()
    db.refresh(service)
    return service


# --- PROFESIONALES ---
@router.get("/professionals", response_model=List[schemas.ProfessionalOut])
def list_professionals(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    business_id = require_business_owner_or_staff(current_user)
    return (
        db.query(models.Professional)
        .join(models.Branch)
        .filter(models.Branch.business_id == business_id)
        .all()
    )


@router.post("/professionals", response_model=schemas.ProfessionalOut, status_code=status.HTTP_201_CREATED)
def create_professional(
    payload: schemas.ProfessionalCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    business_id = require_business_owner_or_staff(current_user)
    branch = (
        db.query(models.Branch)
        .filter(models.Branch.id == payload.branch_id, models.Branch.business_id == business_id)
        .first()
    )
    if not branch:
        raise HTTPException(status_code=404, detail="Sede no encontrada en tu negocio")

    professional = models.Professional(**payload.model_dump())
    db.add(professional)
    db.commit()
    db.refresh(professional)
    return professional


# --- HORARIOS DEL PROFESIONAL ---
@router.post("/professionals/{professional_id}/schedules", response_model=schemas.ScheduleOut, status_code=status.HTTP_201_CREATED)
def add_professional_schedule(
    professional_id: int,
    payload: schemas.ScheduleCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    business_id = require_business_owner_or_staff(current_user)
    professional = (
        db.query(models.Professional)
        .join(models.Branch)
        .filter(models.Professional.id == professional_id, models.Branch.business_id == business_id)
        .first()
    )
    if not professional:
        raise HTTPException(status_code=404, detail="Profesional no encontrado en tu negocio")

    schedule = models.Schedule(professional_id=professional.id, **payload.model_dump())
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule