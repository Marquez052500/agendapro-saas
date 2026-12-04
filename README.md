@"
# AgendaPro SaaS — Plataforma Multi-Tenant de Agendamiento e Inteligencia Operativa

Sistema Full-Stack diseñado para negocios de servicios (droguerías con consultorio, clínicas, barberías y centros estéticos) que centraliza reservas públicas 24/7, gestión operativa de especialistas y analítica financiera en tiempo real.

## Arquitectura y Stack Tecnológico

### Backend (Python)
* **FastAPI:** API RESTful asíncrona con documentación automática OpenAPI/Swagger.
* **PostgreSQL (Neon) + SQLAlchemy:** Modelado relacional multi-tenant con aislamiento estricto por ``business_id``.
* **Seguridad JWT + Passlib:** Autenticación basada en tokens y contraseñas encriptadas.
* **Motor de Disponibilidad:** Cálculo dinámico de cupos descontando jornadas laborales, descansos y validación de cruces de horario (``409 Conflict``).

### Frontend (React + TypeScript)
* **React 18 + TypeScript + Vite:** Interfaz espacial de pantalla completa con *Dynamic Island* superior, *Bento Grid* asimétrico y *Floating Dock*.
* **Tailwind CSS + Framer Motion:** Micro-interacciones físicas, tarjetas *Spotlight* con seguimiento de cursor y transiciones fluidas.
* **Three.js + Recharts:** Visualización volumétrica 3D de rendimiento por servicio y gráficas financieras en vivo.
* **Agenda Interactiva:** Cuadrícula horaria con reprogramación mediante *Drag & Drop*, línea de tiempo en vivo y exportación a CSV.



