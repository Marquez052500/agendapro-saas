import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Sparkles,
  ArrowRight,
  Globe,
  ShieldCheck,
  Zap,
  BarChart3,
  Clock,
  CheckCircle2,
  Layers,
  MousePointerClick,
  Cpu,
} from 'lucide-react';
import SpotlightCard from '../components/SpotlightCard';
import AnimatedNumber from '../components/AnimatedNumber';

type PreviewTab = 'bento' | 'agenda' | 'portal';

export default function LandingPage() {
  const [activePreview, setActivePreview] = useState<PreviewTab>('bento');

  const previewTabs: { id: PreviewTab; label: string; icon: React.ElementType; badge: string }[] = [
    { id: 'bento', label: 'Centro de Comando & 3D', icon: BarChart3, badge: 'Telemetría' },
    { id: 'agenda', label: 'Agenda Drag & Drop', icon: Calendar, badge: 'Tiempo Real' },
    { id: 'portal', label: 'Portal Público 24/7', icon: Globe, badge: 'Multi-Tenant' },
  ];

  return (
    <div className="min-h-screen bg-[#06060a] text-zinc-100 relative overflow-x-hidden selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Capas de Fondo Espacial */}
      <div className="pointer-events-none fixed inset-0 bg-architectural-grid" />
      <div className="pointer-events-none fixed -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-gradient-to-r from-indigo-600/25 via-fuchsia-600/20 to-cyan-500/25 blur-[130px] rounded-full" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 w-[600px] h-[300px] bg-gradient-to-r from-emerald-500/10 to-indigo-600/15 blur-[120px] rounded-full" />

      {/* NAVBAR FLOTANTE ESTILO DYNAMIC ISLAND */}
      <header className="sticky top-4 z-40 px-4 flex justify-center">
        <motion.nav
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          className="relative w-full max-w-6xl px-4 sm:px-6 py-3 rounded-2xl bg-[#0e0e16]/80 border border-white/[0.1] backdrop-blur-2xl shadow-[0_15px_50px_rgba(0,0,0,0.75)] flex items-center justify-between gap-4"
        >
          <div className="pointer-events-none absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />

          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-black text-base tracking-tight text-white">AgendaPro</span>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300">
                SaaS 2.0
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-400">
            <a href="#preview" className="hover:text-white transition">
              Interfaz Espacial
            </a>
            <a href="#arquitectura" className="hover:text-white transition">
              Arquitectura Multi-Tenant
            </a>
            <a href="#metricas" className="hover:text-white transition">
              Rendimiento
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/[0.06] transition"
            >
              Iniciar sesión
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:brightness-110 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5"
            >
              Crear cuenta <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.nav>
      </header>

      {/* SECCIÓN HERO */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-24">
        <div className="text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-xl text-xs text-zinc-300 mb-7 shadow-inner"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Sistema Operativo Multi-Tenant para Negocios de Servicios</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
              FastAPI + React 3D
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="text-4xl sm:text-6xl lg:text-[68px] font-black tracking-tight leading-[1.05] text-white"
          >
            Automatiza tus citas y convierte tu agenda en un{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">
              motor de ingresos
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="mt-6 text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed"
          >
            Configura sedes, especialistas, turnos y descansos en minutos. Comparte tu enlace único
            y deja que tus clientes reserven 24/7 con validación inteligente de cruces y telemetría
            financiera en tiempo real.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:brightness-110 text-white text-sm font-bold shadow-[0_12px_35px_rgba(99,102,241,0.4)] flex items-center gap-2 transition"
            >
              Configurar mi negocio <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/reservar/droguerias-luz-verde"
              className="px-6 py-3.5 rounded-2xl bg-[#11111a]/90 hover:bg-white/[0.08] border border-white/[0.12] text-zinc-200 text-sm font-semibold flex items-center gap-2 transition backdrop-blur-xl"
            >
              <Globe className="w-4 h-4 text-cyan-400" /> Ver demo portal cliente
            </Link>
          </motion.div>
        </div>

        {/* SHOWCASE INTERACTIVO DEL PRODUCTO (VENTANA ESPACIAL) */}
        <motion.section
          id="preview"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.32 }}
          className="mt-16 sm:mt-20"
        >
          {/* Selector de Vistas */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {previewTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activePreview === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActivePreview(tab.id)}
                  className={`relative px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition cursor-pointer border ${
                    isActive
                      ? 'text-white border-indigo-400/50 bg-indigo-500/15 shadow-lg shadow-indigo-500/15'
                      : 'text-zinc-400 border-white/[0.07] bg-[#0e0e16]/70 hover:text-zinc-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-300' : 'text-zinc-500'}`} />
                  <span>{tab.label}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-black/40 text-zinc-300 border border-white/10">
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Marco Cristalino de Simulación en Vivo */}
          <div className="relative rounded-3xl border border-white/[0.12] bg-[#0b0b12]/90 backdrop-blur-2xl shadow-[0_30px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(99,102,241,0.14)] overflow-hidden">
            <div className="pointer-events-none absolute -top-px left-16 right-16 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

            {/* Barra superior tipo macOS / VisionOS */}
            <div className="px-5 py-3.5 border-b border-white/[0.07] bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
                <span className="ml-3 text-[11px] font-mono text-zinc-500 hidden sm:inline">
                  app.agendapro.io / workspace / live-preview
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Motor Sincronizado
              </span>
            </div>

            {/* Contenido Dinámico de la Vista Previa */}
            <div className="p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {activePreview === 'bento' && (
                  <motion.div
                    key="bento"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5"
                  >
                    <div className="lg:col-span-8 p-6 rounded-2xl bg-gradient-to-br from-[#141424] to-[#0d0d14] border border-white/[0.08] flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5" /> Proyección Financiera Activa
                        </span>
                        <div className="mt-2 flex items-baseline gap-3">
                          <span className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-white via-emerald-200 to-cyan-300 bg-clip-text text-transparent">
                            $2.480.000
                          </span>
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg">
                            +24.8% este mes
                          </span>
                        </div>
                      </div>

                      {/* Barras estilizadas de flujo diario */}
                      <div className="mt-8 grid grid-cols-10 gap-2.5 items-end h-32 pt-4">
                        {[32, 58, 44, 78, 65, 92, 70, 86, 98, 84].map((height, idx) => (
                          <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                            <div
                              style={{ height: `${height}%` }}
                              className="w-full rounded-t-lg bg-gradient-to-t from-indigo-600/50 via-purple-500/75 to-cyan-400 border-t border-white/30"
                            />
                            <span className="text-[10px] font-mono text-zinc-500">D{idx + 1}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-4 space-y-4">
                      <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-600/25 via-purple-600/20 to-pink-600/20 border border-indigo-400/30">
                        <div className="flex items-center justify-between text-xs text-indigo-200 font-semibold">
                          <span>TENANT MULTI-EMPRESA</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px]">
                            AISLADO
                          </span>
                        </div>
                        <p className="text-lg font-extrabold text-white mt-2">
                          Clínicas · Barberías · Droguerías
                        </p>
                        <p className="text-xs text-zinc-300 mt-1">
                          Cada negocio opera con su propia base de servicios, horarios y enlace público.
                        </p>
                      </div>

                      <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between">
                        <div>
                          <span className="text-[11px] uppercase font-bold text-cyan-300">
                            Tasa de Asistencia
                          </span>
                          <div className="text-3xl font-black text-white mt-1">98.4%</div>
                          <span className="text-xs text-zinc-400">Cero cruces de horario</span>
                        </div>
                        <CheckCircle2 className="w-10 h-10 text-emerald-400/80" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activePreview === 'agenda' && (
                  <motion.div
                    key="agenda"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-zinc-400 pb-2">
                      <span className="flex items-center gap-1.5 text-indigo-300 font-semibold">
                        <MousePointerClick className="w-4 h-4" /> Arrastra tarjetas entre horas con validación automática en Python
                      </span>
                      <span className="font-mono text-pink-400">● Línea en vivo 14:30</span>
                    </div>

                    {[
                      {
                        hour: '09:00',
                        client: 'Valeria Gómez',
                        service: 'Valoración Clínica General',
                        prof: 'Dr. Andrés Silva',
                        status: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200',
                      },
                      {
                        hour: '10:00',
                        client: 'Carlos Mendoza',
                        service: 'Corte Ejecutivo + Barba',
                        prof: 'Brandon Márquez',
                        status: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-200',
                      },
                      {
                        hour: '11:00',
                        client: 'Franja Disponible',
                        service: 'Suelta aquí cualquier cita para reprogramar al instante',
                        prof: 'Validación 409 Conflict activa',
                        status: 'bg-white/[0.02] border-dashed border-white/15 text-zinc-400',
                      },
                    ].map((slot, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-4 p-3.5 rounded-2xl bg-black/40 border border-white/[0.06]"
                      >
                        <span className="font-mono text-xs text-zinc-400 w-14 shrink-0">
                          {slot.hour}
                        </span>
                        <div className={`flex-1 p-3 rounded-xl border ${slot.status} flex flex-wrap items-center justify-between gap-2`}>
                          <div>
                            <p className="text-xs font-bold text-white">{slot.client}</p>
                            <p className="text-[11px] opacity-85">{slot.service}</p>
                          </div>
                          <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-black/35">
                            {slot.prof}
                          </span>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activePreview === 'portal' && (
                  <motion.div
                    key="portal"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center"
                  >
                    <div className="space-y-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-xs font-bold text-cyan-300">
                        <Globe className="w-3.5 h-3.5" /> Autoservicio sin fricción
                      </span>
                      <h3 className="text-2xl font-extrabold text-white">
                        Tu enlace público listo para Instagram, WhatsApp y Google Maps
                      </h3>
                      <p className="text-sm text-zinc-400 leading-relaxed">
                        Tus clientes eligen el servicio, seleccionan al especialista y ven únicamente
                        los bloques libres reales según turnos, descansos y citas previas.
                      </p>
                      <div className="p-3 rounded-xl bg-black/50 border border-white/10 font-mono text-xs text-indigo-300">
                        https://agendapro.io/reservar/tu-negocio
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#12121c] border border-white/10 space-y-3">
                      <div className="text-xs font-bold text-zinc-300">Horarios disponibles hoy</div>
                      <div className="grid grid-cols-3 gap-2">
                        {['08:30', '09:30', '11:00', '14:00', '15:30', '17:00'].map((t, idx) => (
                          <div
                            key={t}
                            className={`py-2.5 rounded-xl text-center text-xs font-mono font-bold border ${
                              idx === 2
                                ? 'bg-gradient-to-r from-indigo-600 to-pink-600 border-indigo-300 text-white'
                                : 'bg-black/40 border-white/10 text-zinc-300'
                            }`}
                          >
                            {t}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.section>

        {/* MÉTRICAS CLAVE */}
        <section id="metricas" className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Disponibilidad de Reservas', value: 24, suffix: '/7', accent: 'text-cyan-300' },
            { label: 'Aislamiento Multi-Tenant', value: 100, suffix: '%', accent: 'text-emerald-300' },
            { label: 'Cruces de Horario', value: 0, suffix: ' errores', accent: 'text-pink-300' },
            { label: 'Tiempo de Configuración', value: 3, suffix: ' min', accent: 'text-indigo-300' },
          ].map((stat, idx) => (
            <SpotlightCard key={idx} className="p-6 text-center">
              <div className={`text-3xl sm:text-4xl font-black ${stat.accent}`}>
                <AnimatedNumber value={stat.value} suffix={stat.suffix} formatLocale={false} />
              </div>
              <p className="text-xs text-zinc-400 mt-2 font-medium">{stat.label}</p>
            </SpotlightCard>
          ))}
        </section>

        {/* BENTO GRID DE ARQUITECTURA Y CAPACIDADES */}
        <section id="arquitectura" className="mt-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              Ingeniería Full-Stack
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">
              Diseñado para escalar cualquier operación de servicios
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <SpotlightCard
              spotlightColor="rgba(99, 102, 241, 0.2)"
              className="md:col-span-7 p-7 flex flex-col justify-between"
            >
              <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 mb-5">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  Arquitectura Multi-Tenant con Aislamiento por Empresa
                </h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  Un mismo motor soporta múltiples negocios simultáneos. Cada cuenta administra sus
                  propias sedes, catálogo de servicios, precios, especialistas y turnos sin
                  compartir registros.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(6, 182, 212, 0.2)"
              className="md:col-span-5 p-7 flex flex-col justify-between"
            >
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 mb-5">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Cálculo Dinámico de Cupos</h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  El backend en Python evalúa jornada laboral, horas de almuerzo y reservas
                  activas para calcular los intervalos exactos disponibles por especialista.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(236, 72, 153, 0.2)"
              className="md:col-span-5 p-7 flex flex-col justify-between"
            >
              <div className="w-11 h-11 rounded-2xl bg-pink-500/15 border border-pink-400/30 flex items-center justify-center text-pink-300 mb-5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Seguridad JWT & Validación Estricta</h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  Autenticación mediante tokens firmados, contraseñas encriptadas y contratos de
                  datos validados con Pydantic y PostgreSQL.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(16, 185, 129, 0.2)"
              className="md:col-span-7 p-7 flex flex-col justify-between"
            >
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 mb-5">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  Centro de Inteligencia 3D, Paleta de Comandos y Exportación CSV
                </h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  Visualiza ingresos proyectados, retención y rendimiento por profesional con
                  atajos de teclado (<code className="text-indigo-300">Ctrl + K</code>), mapas de
                  calor horarios y reportes descargables en un clic.
                </p>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="mt-20">
          <div className="relative rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-pink-600/20 border border-indigo-400/30 text-center overflow-hidden">
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Listo para operar tu negocio en AgendaPro
            </h2>
            <p className="text-sm text-zinc-300 max-w-xl mx-auto mt-3">
              Crea tu cuenta de empresa en segundos o entra a tu espacio operativo para gestionar tu
              agenda en tiempo real.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/register"
                className="px-6 py-3 rounded-2xl bg-white text-zinc-950 hover:bg-zinc-200 text-sm font-extrabold transition"
              >
                Registrar mi negocio gratis
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 rounded-2xl bg-black/50 border border-white/15 hover:border-white/30 text-white text-sm font-semibold transition"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER MINIMALISTA */}
      <footer className="relative z-10 border-t border-white/[0.07] py-8 px-4 text-center text-xs text-zinc-500">
        AgendaPro SaaS · Desarrollado con Python (FastAPI), PostgreSQL, React, TypeScript y Three.js
      </footer>
    </div>
  );
}