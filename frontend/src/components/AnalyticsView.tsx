import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, BarChart3, PieChart as PieIcon, Award } from 'lucide-react';
import BusinessPass3D from './BusinessPass3D';
import Analytics3DScene from './Analytics3DScene';

interface AnalyticsViewProps {
  analytics: any;
  business: any;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#0d0d12]/95 border border-indigo-500/30 px-3.5 py-2.5 rounded-xl shadow-[0_0_25px_rgba(99,102,241,0.25)] text-xs backdrop-blur-md">
      <p className="font-bold text-white mb-1">{label}</p>
      {payload.map((entry: any, idx: number) => (
        <p key={idx} style={{ color: entry.color }} className="flex items-center justify-between gap-4">
          <span>{entry.name}:</span>
          <strong className="font-mono">
            {entry.name.toLowerCase().includes('ingreso')
              ? `$${Number(entry.value).toLocaleString('es-CO')}`
              : entry.value}
          </strong>
        </p>
      ))}
    </div>
  );
};

export default function AnalyticsView({ analytics, business }: AnalyticsViewProps) {
  if (!analytics) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
        <div className="h-72 bg-zinc-900/60 rounded-2xl border border-zinc-800" />
        <div className="h-72 bg-zinc-900/60 rounded-2xl border border-zinc-800" />
      </div>
    );
  }

  const { kpis, timeline, revenue_by_service, performance_by_professional, status_breakdown } = analytics;
  const activeStatuses = status_breakdown.filter((s: any) => s.value > 0);

  return (
    <div className="space-y-6">
      {/* Fila 1: Gráfica de Área con Gradiente Tri-Color + Tarjeta 3D */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 bg-gradient-to-b from-[#13131a] to-[#0e0e13] p-6 rounded-2xl border border-indigo-500/20 shadow-[0_0_40px_-15px_rgba(99,102,241,0.25)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-gradient-to-tr from-indigo-500 to-pink-500 text-white">
                  <TrendingUp className="w-3.5 h-3.5" />
                </span>
                Proyección de Ingresos y Flujo Diario
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Ventana operativa reciente y citas próximas agendadas
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-300 border border-emerald-400/30">
              Retención: {kpis.retention_rate}%
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="50%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                  <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" stopOpacity={0.45} />
                    <stop offset="50%" stopColor="#6366f1" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="fecha" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="ingresos"
                  name="Ingresos ($)"
                  stroke="url(#strokeGradient)"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorIngresos)"
                  activeDot={{ r: 6, fill: '#ec4899', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tarjeta 3D + Ranking */}
        <div className="flex flex-col justify-between gap-4">
          <BusinessPass3D
            businessName={business?.name || 'AgendaPro'}
            category={business?.category || 'SaaS'}
            slug={business?.slug || 'demo'}
            totalRevenue={kpis.total_revenue}
            activeAppointments={kpis.active_appointments}
          />

          <div className="bg-gradient-to-br from-[#13131a] to-[#0f1419] p-5 rounded-2xl border border-amber-500/20 flex-1 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" /> Top Especialistas
              </span>
              <span className="text-[11px] text-amber-300/80 font-medium">Ranking vivo</span>
            </div>
            <div className="space-y-2.5">
              {performance_by_professional.map((p: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs p-2 rounded-xl bg-white/[0.03] border border-white/5"
                >
                  <span className="text-zinc-200 font-semibold truncate capitalize flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-pink-500 text-[10px] font-bold text-white flex items-center justify-center">
                      {idx + 1}
                    </span>
                    {p.profesional}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-zinc-400">{p.citas} citas</span>
                    <span className="font-bold text-emerald-400">
                      ${Number(p.ingresos).toLocaleString('es-CO')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fila 2: Escenario WebGL 3D Real */}
      <Analytics3DScene
        servicesData={revenue_by_service}
        retentionRate={kpis.retention_rate}
      />

      {/* Fila 3: Gráfica de Barras con Gradiente + Donut Vibrante */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-b from-[#13131a] to-[#0e0e13] p-6 rounded-2xl border border-emerald-500/20">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-gradient-to-tr from-emerald-500 to-cyan-500 text-white">
                <BarChart3 className="w-3.5 h-3.5" />
              </span>
              Rendimiento por Servicio
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Comparativa de ingresos generados y volumen por cada servicio
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenue_by_service} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="barEmerald" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                  <linearGradient id="barPink" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="servicio" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#18181b' }} />
                <Bar dataKey="ingresos" name="Ingresos ($)" fill="url(#barEmerald)" radius={[8, 8, 0, 0]} maxBarSize={48} />
                <Bar dataKey="citas" name="Citas" fill="url(#barPink)" radius={[8, 8, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfica Donut */}
        <div className="bg-gradient-to-b from-[#13131a] to-[#0e0e13] p-6 rounded-2xl border border-violet-500/20 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-gradient-to-tr from-violet-500 to-fuchsia-500 text-white">
                <PieIcon className="w-3.5 h-3.5" />
              </span>
              Estado de la Agenda
            </h2>
            <p className="text-xs text-zinc-400 mt-1">Distribución porcentual de reservas</p>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            {activeStatuses.length === 0 ? (
              <p className="text-xs text-zinc-500">Sin datos suficientes aún</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeStatuses}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={5}
                    stroke="none"
                  >
                    {activeStatuses.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800/80">
            {status_breakdown.map((item: any) => (
              <div key={item.key} className="flex items-center justify-between text-xs px-2 py-1 rounded-lg bg-white/[0.02]">
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <strong className="text-white">{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}