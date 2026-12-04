import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Calendar,
  Briefcase,
  Users,
  CalendarPlus,
  ExternalLink,
  Command,
} from 'lucide-react';

interface FloatingDockProps {
  activeTab: 'analytics' | 'appointments' | 'services' | 'team';
  onSelectTab: (tab: 'analytics' | 'appointments' | 'services' | 'team') => void;
  onNewBooking: () => void;
  publicUrl: string;
  counts: {
    appointments: number;
    services: number;
    team: number;
  };
}

export default function FloatingDock({
  activeTab,
  onSelectTab,
  onNewBooking,
  publicUrl,
  counts,
}: FloatingDockProps) {
  const navItems = [
    {
      id: 'analytics' as const,
      label: 'Comando & 3D',
      icon: BarChart3,
      accent: 'text-indigo-400',
      badge: '3D',
    },
    {
      id: 'appointments' as const,
      label: 'Agenda',
      icon: Calendar,
      accent: 'text-cyan-400',
      badge: counts.appointments,
    },
    {
      id: 'services' as const,
      label: 'Servicios',
      icon: Briefcase,
      accent: 'text-violet-400',
      badge: counts.services,
    },
    {
      id: 'team' as const,
      label: 'Equipo',
      icon: Users,
      accent: 'text-emerald-400',
      badge: counts.team,
    },
  ];

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-3 max-w-[95vw]">
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        className="relative flex items-center gap-1.5 p-2 rounded-2xl bg-[#101018]/85 border border-white/[0.14] backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(99,102,241,0.22)]"
      >
        {/* Reflejo de luz superior de 1px */}
        <div className="pointer-events-none absolute -top-px left-6 right-6 h-px bg-gradient-to-r from-transparent via-indigo-400/70 to-transparent" />

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.07, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              onClick={() => onSelectTab(item.id)}
              className="relative flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer group"
            >
              {isActive && (
                <motion.div
                  layoutId="activeDockPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600/35 via-purple-600/25 to-pink-600/25 border border-indigo-400/45 shadow-inner"
                />
              )}
              <span className="relative z-10 flex items-center gap-2 text-zinc-200 group-hover:text-white">
                <Icon className={`w-4 h-4 ${item.accent}`} />
                <span className="hidden sm:inline">{item.label}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-black/45 text-zinc-300 border border-white/10">
                  {item.badge}
                </span>
              </span>
            </motion.button>
          );
        })}

        <div className="h-6 w-px bg-white/10 mx-1" />

        <motion.button
          whileHover={{ scale: 1.06, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={onNewBooking}
          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:brightness-110 text-white text-xs font-bold shadow-lg shadow-indigo-600/35 cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4" />
          <span className="hidden md:inline">Nueva Cita</span>
        </motion.button>

        <motion.a
          whileHover={{ scale: 1.08, y: -2 }}
          href={publicUrl}
          target="_blank"
          rel="noreferrer"
          title="Abrir Portal Público"
          className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/10 transition"
        >
          <ExternalLink className="w-4 h-4" />
        </motion.a>

        <div
          title="Presiona Ctrl + K"
          className="hidden lg:flex items-center gap-1 px-2.5 py-2 rounded-xl bg-black/45 border border-white/[0.08] text-[10px] font-mono text-zinc-400"
        >
          <Command className="w-3 h-3 text-indigo-400" /> K
        </div>
      </motion.div>
    </div>
  );
}