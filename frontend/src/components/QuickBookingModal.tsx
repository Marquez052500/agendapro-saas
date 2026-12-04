import React, { useEffect, useState } from 'react';
import { X, CalendarPlus } from 'lucide-react';
import api from '../api/client';

interface QuickBookingModalProps {
  open: boolean;
  slug: string;
  branches: any[];
  services: any[];
  professionals: any[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function QuickBookingModal({
  open,
  slug,
  branches,
  services,
  professionals,
  onClose,
  onSuccess,
}: QuickBookingModalProps) {
  const [branchId, setBranchId] = useState<number>(branches[0]?.id || 1);
  const [serviceId, setServiceId] = useState<number>(services[0]?.id || 1);
  const [profId, setProfId] = useState<number>(professionals[0]?.id || 1);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (branches.length > 0) setBranchId(branches[0].id);
    if (services.length > 0) setServiceId(services[0].id);
    if (professionals.length > 0) setProfId(professionals[0].id);
  }, [branches, services, professionals]);

  useEffect(() => {
    if (!open || !slug || !profId || !serviceId || !date) return;
    api
      .get(`/api/public/${slug}/availability`, {
        params: { target_date: date, professional_id: profId, service_id: serviceId },
      })
      .then((res) => {
        setSlots(res.data.available_slots);
        setSelectedSlot(res.data.available_slots[0] || '');
      })
      .catch(() => setSlots([]));
  }, [open, slug, profId, serviceId, date]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) {
      setError('Selecciona una hora disponible');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post(`/api/public/${slug}/book`, {
        branch_id: branchId,
        service_id: serviceId,
        professional_id: profId,
        client_name: clientName,
        client_email: clientEmail || 'cliente@presencial.com',
        client_phone: clientPhone,
        start_datetime: `${date}T${selectedSlot}:00`,
        notes,
      });
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setNotes('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al crear la reserva');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#111113] border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <CalendarPlus className="w-4 h-4 text-indigo-400" /> Agendar Cita Manual
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-400 block mb-1">Servicio</label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(Number(e.target.value))}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white outline-none"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-zinc-400 block mb-1">Especialista</label>
              <select
                value={profId}
                onChange={(e) => setProfId(Number(e.target.value))}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white outline-none"
              >
                {professionals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.display_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-400 block mb-1">Fecha</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white outline-none"
              />
            </div>
            <div>
              <label className="text-zinc-400 block mb-1">Hora disponible</label>
              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white outline-none"
              >
                {slots.length === 0 ? (
                  <option value="">Sin cupos este día</option>
                ) : (
                  slots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="Nombre del cliente"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white outline-none"
            />
            <input
              required
              placeholder="Teléfono / WhatsApp"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white outline-none"
            />
          </div>

          <input
            placeholder="Notas opcionales"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white outline-none"
          />

          <button
            type="submit"
            disabled={submitting || slots.length === 0}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
          >
            {submitting ? 'Agendando...' : 'Confirmar Reserva'}
          </button>
        </form>
      </div>
    </div>
  );
}