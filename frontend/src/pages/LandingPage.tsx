import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  Users,
  Globe,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 selection:bg-indigo-500/30">
      {/* Grid sutil de fondo */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Navbar */}
      <header className="relative z-10 border-b border-zinc-800/80 bg-[#0A0A0A]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">AgendaPro</span>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400">
              SaaS
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-medium text-zinc-400 hover:text-white transition"
            >
              Iniciar sesión
            </Link>
            <Link
              to="/register"
              className="text-sm font-medium bg-white text-zinc-950 hover:bg-zinc-200 px-4 py-2 rounded-lg transition"
            >
              Crear cuenta gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10">
        <section className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300 mb-8">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Plataforma Multi-Tenant de Reservas y Gestión Operativa</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.1] mb-6">
            Automatiza tus citas y convierte tu agenda en un{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              motor de ingresos
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-zinc-400 leading-relaxed mb-10">
            Configura tus sedes, servicios y horarios laborales en minutos. Comparte tu enlace único
            con tus clientes y deja que reserven 24/7 sin cruces de horario ni llamadas interminables.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-6 py-3 rounded-xl text-sm transition shadow-lg shadow-indigo-600/25"
            >
              Configurar mi negocio <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/reservar/droguerias-luz-verde"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 font-medium px-6 py-3 rounded-xl text-sm transition"
            >
              <Globe className="w-4 h-4 text-zinc-400" /> Ver demo portal cliente
            </Link>
          </div>
        </section>

        {/* Bento Features */}
        <section className="max-w-6xl mx-auto px-6 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-2xl bg-[#111113] border border-zinc-800/80 hover:border-zinc-700 transition">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-white mb-2">Disponibilidad Inteligente</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Cálculo automático de turnos libres según la duración de cada servicio, bloques de
                almuerzo y citas activas en tiempo real.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#111113] border border-zinc-800/80 hover:border-zinc-700 transition">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-white mb-2">Multi-Sede y Especialistas</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Administra múltiples sucursales y asigna jornadas independientes a cada miembro de tu
                equipo desde un solo panel centralizado.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#111113] border border-zinc-800/80 hover:border-zinc-700 transition">
              <div className="w-10 h-10 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-white mb-2">Arquitectura Multi-Tenant</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Aislamiento total de datos por negocio con autenticación JWT y enlace público
                personalizado listo para compartir por WhatsApp o Instagram.
              </p>
            </div>
          </div>

          <div className="mt-10 p-6 rounded-2xl bg-gradient-to-r from-zinc-900 via-[#111113] to-zinc-900 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Sin tarjetas de crédito ni configuraciones complejas. Empieza hoy mismo.</span>
            </div>
            <Link
              to="/login"
              className="text-xs font-semibold uppercase tracking-wider text-indigo-400 hover:text-indigo-300"
            >
              Ir al panel →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}