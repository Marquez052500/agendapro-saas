import React from 'react';
import {
  X,
  Calendar,
  Clock,
  Phone,
  Mail,
  User,
  Briefcase,
  CheckCircle2,
  XCircle,
  MessageCircle,
  FileText,
} from 'lucide-react';

interface AppointmentDrawerProps {
  appointment: any | null;
  service: any;
  professional: any;
  businessName: string;
  onClose: () => void;
  onStatusChange: (id: number, status: string) => void;
}

export default function AppointmentDrawer({
  appointment,
  service,
  professional,
  businessName,
  onClose,
  onStatusChange,
}: AppointmentDrawerProps) {
  if (!appointment) return null;

  const dateObj = new Date(appointment.start_datetime);
  const formattedDate = dateObj.toLocaleDateString('es-CO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedTime = dateObj.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const cleanPhone = appointment.client_phone.replace(/\D/g, '');
  const waPhone = cleanPhone.startsWith('57') ? cleanPhone : `57${cleanPhone}`;
  const waMessage = encodeURIComponent(
    `Hola ${appointment.client_name}, te saludamos de *${businessName}*. Te recordamos tu cita de *${
      service?.name || 'atención'
    }* el ${formattedDate} a las ${formattedTime} con ${
      professional?.display_name || 'nuestro equipo'
    }. ¡Te esperamos!`
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#111113] border-l border-zinc-800 h-full p-6 flex flex-col justify-between overflow-y-auto shadow-2xl"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-indigo-400">
                Ficha de Reserva #{appointment.id}
              </span>
              <h2 className="text-lg font-bold text-white mt-0.5 capitalize">
                {appointment.client_name}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800/90 space-y-3 text-xs">
            <div className="flex items-center gap-2.5 text-zinc-300">
              <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="capitalize">{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-300">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {formattedTime} ({service?.duration_minutes || 30} minutos)
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-300">
              <Briefcase className="w-4 h-4 text-violet-400 shrink-0" />
              <span>
                {service?.name || 'Servicio'} —{' '}
                <strong className="text-emerald-400">
                  ${Number(service?.price || 0).toLocaleString('es-CO')}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-300">
              <User className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="capitalize">
                Especialista: {professional?.display_name || 'Asignado'}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Contacto del Cliente
            </h3>
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800/90 space-y-2.5 text-xs">
              <p className="flex items-center gap-2.5 text-zinc-300">
                <Phone className="w-4 h-4 text-zinc-500" /> {appointment.client_phone}
              </p>
              <p className="flex items-center gap-2.5 text-zinc-300">
                <Mail className="w-4 h-4 text-zinc-500" /> {appointment.client_email}
              </p>
              {appointment.notes && (
                <p className="flex items-start gap-2.5 text-zinc-400 pt-2 border-t border-zinc-800/70">
                  <FileText className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                  <span>{appointment.notes}</span>
                </p>
              )}
            </div>
          </div>

          <a
            href={`https://wa.me/${waPhone}?text=${waMessage}`}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl text-xs transition shadow-lg shadow-emerald-600/20"
          >
            <MessageCircle className="w-4 h-4" /> Enviar recordatorio por WhatsApp
          </a>
        </div>

        {appointment.status !== 'COMPLETED' && appointment.status !== 'CANCELLED' && (
          <div className="pt-4 border-t border-zinc-800 grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                onStatusChange(appointment.id, 'COMPLETED');
                onClose();
              }}
              className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Completar
            </button>
            <button
              onClick={() => {
                onStatusChange(appointment.id, 'CANCELLED');
                onClose();
              }}
              className="flex items-center justify-center gap-1.5 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              <XCircle className="w-4 h-4" /> Cancelar cita
            </button>
          </div>
        )}
      </div>
    </div>
  );
}