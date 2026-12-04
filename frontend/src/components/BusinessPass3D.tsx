import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Calendar, Sparkles, ShieldCheck, Globe } from 'lucide-react';

interface BusinessPass3DProps {
  businessName: string;
  category: string;
  slug: string;
  totalRevenue: number;
  activeAppointments: number;
}

export default function BusinessPass3D({
  businessName,
  category,
  slug,
  totalRevenue,
  activeAppointments,
}: BusinessPass3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 18, stiffness: 260 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [14, -14]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-16, 16]), springConfig);
  const glareX = useSpring(useTransform(mouseX, [-0.5, 0.5], [0, 100]), springConfig);
  const glareY = useSpring(useTransform(mouseY, [-0.5, 0.5], [0, 100]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div style={{ perspective: 1000 }} className="w-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative w-full rounded-2xl p-6 bg-gradient-to-br from-indigo-600/35 via-fuchsia-600/20 to-cyan-500/30 border border-indigo-400/40 shadow-[0_0_45px_-10px_rgba(99,102,241,0.45)] overflow-hidden select-none cursor-grab active:cursor-grabbing backdrop-blur-xl"
      >
        {/* Esferas de luz interna */}
        <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-fuchsia-500/30 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-cyan-400/25 blur-2xl pointer-events-none" />

        {/* Brillo holográfico */}
        <motion.div
          style={{
            background: useTransform(
              [glareX, glareY],
              ([x, y]) =>
                `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.28), rgba(236,72,153,0.12) 40%, transparent 70%)`
            ),
          }}
          className="absolute inset-0 pointer-events-none"
        />

        <div style={{ transform: 'translateZ(28px)' }} className="relative z-10 flex flex-col justify-between h-full space-y-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-pink-500/30">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300 block">
                  Tenant Verificado
                </span>
                <h3 className="text-base font-extrabold text-white capitalize leading-tight">
                  {businessName}
                </h3>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300 shadow-sm shadow-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              ONLINE
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 py-3.5 px-4 rounded-xl bg-black/45 border border-white/15 backdrop-blur-md">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-indigo-200/80 block">
                Facturación Proyectada
              </span>
              <span className="text-xl font-extrabold bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                ${totalRevenue.toLocaleString('es-CO')}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-indigo-200/80 block">
                Reservas Activas
              </span>
              <span className="text-xl font-extrabold text-white">
                {activeAppointments} <span className="text-xs font-medium text-pink-300">turnos</span>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-indigo-100/80 pt-1">
            <span className="flex items-center gap-1.5 truncate max-w-[205px]">
              <Globe className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span className="truncate font-mono">/reservar/{slug}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-pink-200 font-medium">
              <Sparkles className="w-3 h-3 text-amber-300" /> {category}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}