import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { TrendingUp, Activity, Award, Zap, ArrowUpRight, Clock, CheckCircle2 } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import BusinessPass3D from './BusinessPass3D';
import Analytics3DScene from './Analytics3DScene';
import AnimatedNumber from './AnimatedNumber';
import UserAvatar from './UserAvatar';

interface BentoOverviewProps {
  analytics: any;
  business: any;
  appointments: any[];
  onGoToAppointments: () => void;
}

export default function BentoOverview({
  analytics,
  business,
  appointments,
  onGoToAppointments,
}: BentoOverviewProps) {
  if (!analytics) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 h-80 rounded-3xl bg-[#0e0e16] border border-white/10 shimmer-card" />
        <div className="lg:col-span-4 h-80 rounded-3xl bg-[#0e0e16] border border-white/10 shimmer-card" />
      </div>
    );
  }

  const { kpis, timeline, revenue_by_service, performance_by_professional } = analytics;
  const retention = Number(kpis.retention_rate ?? 100);
  const circleCircumference = 2 * Math.PI * 36;
  const strokeDashoffset = circleCircumference - (retention / 100) * circleCircumference;

  const hoursRange = Array.from({ length: 12 }, (_, i) => i + 8);
  const heatCells = hoursRange.map((hour) => {
    const count = appointments.filter((a) => new Date(a.start_datetime).getHours() === hour).length;
    return { hour, count };
  });

  const cleanCategory =
    business?.category && business.category !== 'string'
      ? business.category
      : 'Centro Operativo SaaS';

  return (
    <div className="space-y-5">
      {/* FILA 1: BENTO ASIMÉTRICO PRINCIPAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <SpotlightCard
          spotlightColor="rgba(236, 72, 153, 0.16)"
          className="lg:col-span-8 p-6 flex flex-col justify-between bg-gradient-to-br from-[#141422] via-[#0e0e15] to-[#0b0b10]"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-bold text-emerald-300 mb-3">
                <Zap className="w-3 h-3" /> Rendimiento Financiero en Vivo
              </div>
              <div className="flex items-baseline gap-3">
                <h2 className="text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-emerald-200 to-cyan-300 bg-clip-text text-transparent">
                  <AnimatedNumber value={Number(kpis.total_revenue ?? 0)} prefix="$" />
                </h2>
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-0.5 bg-emerald-500/10 px-2 py-0.5 rounded-lg">
                  <ArrowUpRight className="w-3.5 h-3.5" /> Activo
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1.5">
                Facturación acumulada sobre <strong className="text-white">{kpis.active_appointments}</strong> reservas activas y{' '}
                <strong className="text-indigo-300">{kpis.completed_appointments}</strong> atendidas
              </p>
            </div>

            <button
              onClick={onGoToAppointments}
              className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 transition cursor-pointer"
            >
              Abrir Agenda <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>

          <div className="h-52 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="bentoStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="50%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                  <linearGradient id="bentoFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="fecha" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d0d14',
                    borderColor: 'rgba(99,102,241,0.35)',
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="ingresos"
                  name="Ingresos ($)"
                  stroke="url(#bentoStroke)"
                  strokeWidth={3}
                  fill="url(#bentoFill)"
                  activeDot={{ r: 6, fill: '#ec4899', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        <div className="lg:col-span-4 flex flex-col justify-between gap-5">
          <BusinessPass3D
            businessName={business?.name || 'AgendaPro'}
            category={cleanCategory}
            slug={business?.slug || 'demo'}
            totalRevenue={kpis.total_revenue}
            activeAppointments={kpis.active_appointments}
          />
        </div>
      </div>

      {/* FILA 2: 3 WIDGETS BENTO DE TELEMETRÍA */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SpotlightCard spotlightColor="rgba(6, 182, 212, 0.18)" className="p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Índice de Retención
            </span>
            <div className="text-3xl font-black text-white mt-2">
              <AnimatedNumber value={retention} suffix="%" formatLocale={false} />
            </div>
            <p className="text-xs text-zinc-400 mt-1">Reservas efectivas sin cancelación</p>
          </div>

          <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
            <svg className="w-24 h-24 -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="36"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r="36"
                stroke="url(#ringGrad)"
                strokeWidth="8"
                strokeDasharray={circleCircumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
              <defs>
                <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
            <Activity className="w-5 h-5 text-cyan-300 absolute" />
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(168, 85, 247, 0.18)" className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Mapa de Calor Horario
            </span>
            <span className="text-[10px] text-zinc-400">08h - 19h</span>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {heatCells.map((cell) => {
              const intensity =
                cell.count === 0
                  ? 'bg-white/[0.04] border-white/[0.06] text-zinc-500'
                  : cell.count === 1
                  ? 'bg-indigo-500/35 border-indigo-400/50 text-white shadow-sm shadow-indigo-500/20'
                  : 'bg-gradient-to-br from-fuchsia-500 to-indigo-500 border-pink-300/60 text-white shadow-md shadow-pink-500/30';

              return (
                <div
                  key={cell.hour}
                  title={`${cell.hour}:00 — ${cell.count} cita(s)`}
                  className={`h-9 rounded-xl border flex flex-col items-center justify-center text-[10px] font-mono font-bold transition ${intensity}`}
                >
                  <span>{cell.hour}h</span>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-zinc-400 mt-3">Franjas con mayor concentración de turnos</p>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(245, 158, 11, 0.16)" className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" /> Top Especialistas
            </span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>

          <div className="space-y-2">
            {performance_by_professional.slice(0, 2).map((p: any, i: number) => (
              <div
                key={i}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs"
              >
                <span className="font-bold text-white capitalize truncate flex items-center gap-2.5">
                  <UserAvatar name={p.profesional} size="sm" />
                  <span className="truncate">{p.profesional}</span>
                </span>
                <span className="font-mono font-bold text-emerald-400 shrink-0">
                  ${Number(p.ingresos).toLocaleString('es-CO')}
                </span>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* FILA 3: ESCENARIO WEBGL 3D */}
      <Analytics3DScene servicesData={revenue_by_service} retentionRate={retention} />
    </div>
  );
}