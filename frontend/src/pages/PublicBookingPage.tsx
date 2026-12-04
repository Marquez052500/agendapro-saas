import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, User, CheckCircle2, Phone, Sparkles } from 'lucide-react';
import api from '../api/client';

export default function PublicBookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedProf, setSelectedProf] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>('');

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);

  useEffect(() => {
    const loadBusiness = async () => {
      try {
        const res = await api.get(`/api/public/${slug}`);
        setBusiness(res.data);
        if (res.data.branches?.length > 0) setSelectedBranch(res.data.branches[0].id);
        if (res.data.services?.length > 0) setSelectedService(res.data.services[0].id);
        if (res.data.professionals?.length > 0) setSelectedProf(res.data.professionals[0].id);
      } catch {
        setError('No encontramos este negocio o no está activo.');
      } finally {
        setLoading(false);
      }
    };
    loadBusiness();
  }, [slug]);

  useEffect(() => {
    const fetchAvailability = async () => {
      if (!slug || !selectedProf || !selectedService || !selectedDate) return;
      setLoadingSlots(true);
      setSelectedSlot('');
      try {
        const res = await api.get(`/api/public/${slug}/availability`, {
          params: {
            target_date: selectedDate,
            professional_id: selectedProf,
            service_id: selectedService,
          },
        });
        setAvailableSlots(res.data.available_slots);
      } catch {
        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchAvailability();
  }, [slug, selectedProf, selectedService, selectedDate]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranch || !selectedService || !selectedProf || !selectedSlot) return;
    setSubmitting(true);
    setError('');

    try {
      const startDatetime = `${selectedDate}T${selectedSlot}:00`;
      const res = await api.post(`/api/public/${slug}/book`, {
        branch_id: selectedBranch,
        service_id: selectedService,
        professional_id: selectedProf,
        client_name: clientName,
        client_email: clientEmail,
        client_phone: clientPhone,
        start_datetime: startDatetime,
        notes,
      });
      setBookingSuccess(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'No se pudo agendar la cita');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-zinc-400 text-sm">
        Cargando agenda...
      </div>
    );
  }

  if (error && !business) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-red-400 font-medium text-sm">
        {error}
      </div>
    );
  }

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111113] rounded-2xl border border-zinc-800 p-8 text-center shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-xl font-bold text-white mb-2">¡Cita Confirmada!</h1>
          <p className="text-xs text-zinc-400 mb-6">
            Tu reserva en <span className="font-semibold text-white">{business.name}</span> quedó
            registrada con éxito.
          </p>
          <div className="bg-zinc-950 rounded-xl p-4 text-left text-xs space-y-2.5 mb-6 border border-zinc-800/80">
            <p className="flex justify-between">
              <span className="text-zinc-500">Fecha:</span>
              <strong className="text-zinc-200">{selectedDate}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-zinc-500">Hora:</span>
              <strong className="text-indigo-400">{selectedSlot}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-zinc-500">Cliente:</span>
              <strong className="text-zinc-200">{bookingSuccess.client_name}</strong>
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-medium transition cursor-pointer"
          >
            Agendar otra cita
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-[#111113] rounded-2xl border border-zinc-800/90 p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium rounded-full">
              <Sparkles className="w-3 h-3" /> {business.category}
            </span>
            <span className="text-[11px] text-zinc-500">Powered by AgendaPro</span>
          </div>
          <h1 className="text-2xl font-bold text-white capitalize">{business.name}</h1>
          <div className="flex flex-wrap gap-4 mt-3 text-xs text-zinc-400">
            {business.branches?.[0] && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                {business.branches[0].address}, {business.branches[0].city}
              </span>
            )}
            {business.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-zinc-500" />
                {business.phone}
              </span>
            )}
          </div>
        </div>

        <form
          onSubmit={handleBook}
          className="bg-[#111113] rounded-2xl border border-zinc-800/90 p-6 space-y-6"
        >
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
              1. Selecciona el servicio
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {business.services.map((srv: any) => (
                <button
                  type="button"
                  key={srv.id}
                  onClick={() => setSelectedService(srv.id)}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                    selectedService === srv.id
                      ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500'
                      : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-semibold text-white text-sm">{srv.name}</div>
                  <div className="text-xs text-zinc-400 mt-1.5 flex justify-between">
                    <span>{srv.duration_minutes} min</span>
                    <span className="font-semibold text-emerald-400">
                      ${Number(srv.price).toLocaleString('es-CO')}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-800/80">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-400" /> 2. Especialista
              </label>
              <select
                value={selectedProf || ''}
                onChange={(e) => setSelectedProf(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white outline-none focus:border-indigo-500"
              >
                {business.professionals.map((prof: any) => (
                  <option key={prof.id} value={prof.id}>
                    {prof.display_name} {prof.specialty ? `(${prof.specialty})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" /> 3. Fecha de la cita
              </label>
              <input
                type="date"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-800/80">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" /> 4. Horarios disponibles
            </label>
            {loadingSlots ? (
              <p className="text-xs text-zinc-500">Consultando turnos libres...</p>
            ) : availableSlots.length === 0 ? (
              <p className="text-xs text-amber-400 bg-amber-500/10 p-3.5 rounded-xl border border-amber-500/20">
                No hay turnos disponibles para esta fecha. Prueba otro día de la semana.
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {availableSlots.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition cursor-pointer ${
                      selectedSlot === slot
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                        : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedSlot && (
            <div className="pt-4 border-t border-zinc-800/80 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                5. Tus datos para confirmar
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Tu nombre completo"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white outline-none focus:border-indigo-500"
                />
                <input
                  type="email"
                  required
                  placeholder="Correo electrónico"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white outline-none focus:border-indigo-500"
                />
                <input
                  required
                  placeholder="Teléfono / WhatsApp"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
              <input
                placeholder="Notas opcionales (ej. alergias, observaciones...)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white outline-none focus:border-indigo-500"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer shadow-lg shadow-indigo-600/20"
              >
                {submitting ? 'Confirmando reserva...' : `Confirmar cita a las ${selectedSlot}`}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}