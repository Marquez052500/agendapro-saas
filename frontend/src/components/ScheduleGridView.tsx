import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Calendar as CalendarIcon, GripVertical } from 'lucide-react';
import UserAvatar from './UserAvatar';

interface ScheduleGridViewProps {
  appointments: any[];
  services: any[];
  professionals: any[];
  onSelectAppointment: (appt: any) => void;
  onRescheduleAppointment: (appointmentId: number, newStartIso: string) => Promise<void>;
}

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 07:00 a 20:00

export default function ScheduleGridView({
  appointments,
  services,
  professionals,
  onSelectAppointment,
  onRescheduleAppointment,
}: ScheduleGridViewProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [selectedDay, setSelectedDay] = useState<string>(() => {
    const hasToday = appointments.some((a) => a.start_datetime.startsWith(todayStr));
    if (hasToday) return todayStr;
    if (appointments.length > 0) return appointments[0].start_datetime.split('T')[0];
    return todayStr;
  });

  const [now, setNow] = useState<Date>(new Date());
  const [draggedAppt, setDraggedAppt] = useState<any | null>(null);
  const [dragOverHour, setDragOverHour] = useState<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const shiftDay = (days: number) => {
    const d = new Date(`${selectedDay}T12:00:00`);
    d.setDate(d.getDate() + days);
    setSelectedDay(d.toISOString().split('T')[0]);
  };

  const dayAppointments = appointments.filter((a) =>
    a.start_datetime.startsWith(selectedDay)
  );

  const getService = (id: number) => services.find((s) => s.id === id);
  const getProf = (id: number) => professionals.find((p) => p.id === id);

  const handleDropOnHour = async (targetHour: number) => {
    setDragOverHour(null);
    if (!draggedAppt) return;

    const currentHour = new Date(draggedAppt.start_datetime).getHours();
    if (currentHour === targetHour) {
      setDraggedAppt(null);
      return;
    }

    const hourStr = targetHour.toString().padStart(2, '0');
    const newStartIso = `${selectedDay}T${hourStr}:00:00`;
    const apptId = draggedAppt.id;
    setDraggedAppt(null);

    await onRescheduleAppointment(apptId, newStartIso);
  };

  const statusStyles: Record<string, string> = {
    CONFIRMED:
      'bg-emerald-500/15 border-emerald-500/40 text-emerald-100 hover:bg-emerald-500/25 shadow-lg shadow-emerald-950/20',
    COMPLETED:
      'bg-indigo-500/15 border-indigo-500/40 text-indigo-100 hover:bg-indigo-500/25 shadow-lg shadow-indigo-950/20',
    PENDING:
      'bg-amber-500/15 border-amber-500/40 text-amber-100 hover:bg-amber-500/25',
    CANCELLED:
      'bg-red-500/10 border-red-500/30 text-red-300 opacity-60 line-through',
  };

  const formattedHeaderDate = new Date(`${selectedDay}T12:00:00`).toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const isViewingToday = selectedDay === todayStr;
  const currentHour = now.getHours();
  const currentMinutePercent = Math.round((now.getMinutes() / 60) * 100);

  return (
    <div className="bg-[#0e0e16]/90 rounded-3xl border border-white/[0.09] overflow-hidden backdrop-blur-xl">
      <div className="p-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => shiftDay(-1)}
            className="p-2 rounded-xl bg-black/50 border border-white/10 hover:border-indigo-400/50 text-zinc-300 cursor-pointer transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value)}
            className="px-3 py-1.5 bg-black/50 border border-white/10 rounded-xl text-xs font-medium text-white outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => shiftDay(1)}
            className="p-2 rounded-xl bg-black/50 border border-white/10 hover:border-indigo-400/50 text-zinc-300 cursor-pointer transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSelectedDay(todayStr)}
            className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 hover:border-white/20 text-xs text-zinc-200 cursor-pointer transition"
          >
            Hoy
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-indigo-300/80 hidden md:inline">
            Arrastra una cita a otra hora para reprogramarla
          </span>
          <span className="text-xs font-semibold text-zinc-200 capitalize hidden sm:inline">
            {formattedHeaderDate}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 font-bold">
            {dayAppointments.length} {dayAppointments.length === 1 ? 'turno' : 'turnos'}
          </span>
        </div>
      </div>

      <div className="divide-y divide-white/[0.06] max-h-[560px] overflow-y-auto">
        {HOURS.map((hour) => {
          const hourStr = `${hour.toString().padStart(2, '0')}:00`;
          const isDropTarget = dragOverHour === hour;
          const isPastHour = isViewingToday && hour < currentHour;
          const isCurrentHour = isViewingToday && hour === currentHour;

          const slotAppts = dayAppointments.filter(
            (a) => new Date(a.start_datetime).getHours() === hour
          );

          return (
            <div
              key={hour}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverHour !== hour) setDragOverHour(hour);
              }}
              onDragLeave={() => setDragOverHour(null)}
              onDrop={(e) => {
                e.preventDefault();
                handleDropOnHour(hour);
              }}
              className={`relative flex min-h-[78px] group transition-colors ${
                isDropTarget
                  ? 'bg-indigo-500/20 ring-1 ring-inset ring-indigo-400'
                  : isPastHour
                  ? 'bg-black/25 opacity-75'
                  : 'hover:bg-white/[0.02]'
              }`}
            >
              {/* Indicador Neón de Hora Actual */}
              {isCurrentHour && (
                <div
                  style={{ top: `${currentMinutePercent}%` }}
                  className="pointer-events-none absolute left-16 right-0 z-20 flex items-center"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500 shadow-[0_0_10px_#ec4899] -ml-1.5" />
                  <div className="flex-1 h-[1.5px] bg-gradient-to-r from-pink-500 via-fuchsia-500/70 to-transparent" />
                </div>
              )}

              <div className="w-20 shrink-0 py-3 px-4 text-xs font-mono text-zinc-500 border-r border-white/[0.07] flex items-start justify-end">
                <span className={isCurrentHour ? 'text-pink-400 font-bold' : ''}>{hourStr}</span>
              </div>

              <div className="flex-1 p-2.5 flex flex-wrap gap-3 items-center">
                {slotAppts.length === 0 ? (
                  <span
                    className={`text-[11px] flex items-center gap-1 transition ${
                      isDropTarget
                        ? 'text-indigo-200 font-semibold opacity-100'
                        : 'text-zinc-600 opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    <CalendarIcon className="w-3 h-3" />
                    {isDropTarget ? `Soltar aquí para mover a ${hourStr}` : 'Disponible'}
                  </span>
                ) : (
                  slotAppts.map((appt) => {
                    const srv = getService(appt.service_id);
                    const prof = getProf(appt.professional_id);
                    const timeFormatted = new Date(appt.start_datetime).toLocaleTimeString('es-CO', {
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    const isDraggable = appt.status !== 'CANCELLED';

                    return (
                      <div
                        key={appt.id}
                        draggable={isDraggable}
                        onDragStart={() => setDraggedAppt(appt)}
                        onDragEnd={() => {
                          setDraggedAppt(null);
                          setDragOverHour(null);
                        }}
                        onClick={() => onSelectAppointment(appt)}
                        className={`flex-1 min-w-[240px] max-w-md p-3.5 rounded-2xl border text-left transition select-none ${
                          isDraggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                        } ${
                          draggedAppt?.id === appt.id ? 'opacity-40 scale-95' : ''
                        } ${
                          statusStyles[appt.status] || 'bg-zinc-800 border-zinc-700 text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold mb-2">
                          <span className="flex items-center gap-2 capitalize truncate">
                            {isDraggable && <GripVertical className="w-3.5 h-3.5 opacity-60 shrink-0" />}
                            <UserAvatar name={appt.client_name} size="sm" />
                            <span className="truncate">{appt.client_name}</span>
                          </span>
                          <span className="flex items-center gap-1 font-mono text-[11px] bg-black/35 px-2 py-0.5 rounded-md shrink-0">
                            <Clock className="w-3 h-3" /> {timeFormatted}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] opacity-90 pl-5">
                          <span className="font-medium">{srv?.name || 'Servicio'}</span>
                          <span className="text-zinc-300 capitalize">
                            {prof?.display_name || 'Especialista'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}