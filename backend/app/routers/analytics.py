from datetime import datetime, timedelta
from collections import defaultdict
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.security import get_current_user

router = APIRouter(prefix="/api/manage/analytics", tags=["Analytics & Reporting"])


@router.get("/overview")
def get_analytics_overview(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if not current_user.business_id:
        raise HTTPException(status_code=403, detail="Usuario sin negocio asociado")

    business_id = current_user.business_id

    appointments = (
        db.query(models.Appointment)
        .filter(models.Appointment.business_id == business_id)
        .all()
    )
    services = (
        db.query(models.Service)
        .filter(models.Service.business_id == business_id)
        .all()
    )
    professionals = (
        db.query(models.Professional)
        .join(models.Branch)
        .filter(models.Branch.business_id == business_id)
        .all()
    )

    service_map = {s.id: s for s in services}
    prof_map = {p.id: p for p in professionals}

    # 1. Distribución por estado
    status_counts = defaultdict(int)
    for a in appointments:
        status_counts[a.status.value] += 1

    status_breakdown = [
        {"name": "Completadas", "key": "COMPLETED", "value": status_counts["COMPLETED"], "color": "#6366f1"},
        {"name": "Confirmadas", "key": "CONFIRMED", "value": status_counts["CONFIRMED"], "color": "#10b981"},
        {"name": "Pendientes", "key": "PENDING", "value": status_counts["PENDING"], "color": "#f59e0b"},
        {"name": "Canceladas", "key": "CANCELLED", "value": status_counts["CANCELLED"], "color": "#ef4444"},
    ]

    # 2. Ingresos y citas por servicio (Gráfica de Barras)
    service_stats = defaultdict(lambda: {"citas": 0, "ingresos": 0.0})
    for a in appointments:
        if a.status != models.AppointmentStatus.CANCELLED:
            srv = service_map.get(a.service_id)
            if srv:
                service_stats[srv.name]["citas"] += 1
                service_stats[srv.name]["ingresos"] += float(srv.price)

    revenue_by_service = [
        {"servicio": name, "citas": data["citas"], "ingresos": data["ingresos"]}
        for name, data in service_stats.items()
    ]
    if not revenue_by_service:
        revenue_by_service = [{"servicio": s.name, "citas": 0, "ingresos": 0} for s in services]

    # 3. Rendimiento por especialista
    prof_stats = defaultdict(lambda: {"citas": 0, "ingresos": 0.0})
    for a in appointments:
        if a.status != models.AppointmentStatus.CANCELLED:
            prof = prof_map.get(a.professional_id)
            srv = service_map.get(a.service_id)
            if prof:
                prof_stats[prof.display_name]["citas"] += 1
                prof_stats[prof.display_name]["ingresos"] += float(srv.price) if srv else 0.0

    performance_by_professional = [
        {"profesional": name, "citas": data["citas"], "ingresos": data["ingresos"]}
        for name, data in prof_stats.items()
    ]
    if not performance_by_professional:
        performance_by_professional = [
            {"profesional": p.display_name, "citas": 0, "ingresos": 0} for p in professionals
        ]

    # 4. Serie temporal (últimos 7 días + próximos 7 días para visualizar agenda futura)
    today = datetime.now().date()
    daily_map = defaultdict(lambda: {"citas": 0, "ingresos": 0.0})
    for a in appointments:
        if a.status != models.AppointmentStatus.CANCELLED:
            day_str = a.start_datetime.strftime("%d/%m")
            srv = service_map.get(a.service_id)
            daily_map[day_str]["citas"] += 1
            daily_map[day_str]["ingresos"] += float(srv.price) if srv else 0.0

    timeline = []
    for offset in range(-3, 8):
        d = today + timedelta(days=offset)
        label = d.strftime("%d/%m")
        timeline.append({
            "fecha": label,
            "citas": daily_map[label]["citas"],
            "ingresos": daily_map[label]["ingresos"],
        })

    total_revenue = sum(
        float(service_map[a.service_id].price)
        for a in appointments
        if a.status != models.AppointmentStatus.CANCELLED and a.service_id in service_map
    )
    active_count = sum(1 for a in appointments if a.status != models.AppointmentStatus.CANCELLED)
    cancelled_count = status_counts["CANCELLED"]
    total_all = len(appointments)
    retention_rate = round(((total_all - cancelled_count) / total_all) * 100, 1) if total_all > 0 else 100.0

    return {
        "kpis": {
            "total_revenue": total_revenue,
            "active_appointments": active_count,
            "completed_appointments": status_counts["COMPLETED"],
            "retention_rate": retention_rate,
        },
        "timeline": timeline,
        "revenue_by_service": revenue_by_service,
        "performance_by_professional": performance_by_professional,
        "status_breakdown": status_breakdown,
    }