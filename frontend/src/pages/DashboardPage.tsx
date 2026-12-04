import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Copy,
  Check,
  LogOut,
  Plus,
  Clock,
  Search,
  Download,
  LayoutGrid,
  List,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import BentoOverview from '../components/BentoOverview';
import FloatingDock from '../components/FloatingDock';
import CommandPalette from '../components/CommandPalette';
import ScheduleGridView from '../components/ScheduleGridView';
import AppointmentDrawer from '../components/AppointmentDrawer';
import QuickBookingModal from '../components/QuickBookingModal';
import UserAvatar from '../components/UserAvatar';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'analytics' | 'appointments' | 'services' | 'team'>('analytics');
  const [apptViewMode, setApptViewMode] = useState<'calendar' | 'table'>('calendar');
  const [selectedAppt, setSelectedAppt] = useState<any | null>(null);
  const [quickBookOpen, setQuickBookOpen] = useState(false);

  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [analytics, setAnalytics] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [filterDate, setFilterDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [profFilter, setProfFilter] = useState<string>('ALL');

  const [branches, setBranches] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);

  const [newService, setNewService] = useState({ name: '', description: '', duration_minutes: 30, price: 20000 });
  const [newProf, setNewProf] = useState({ branch_id: 1, display_name: '', specialty: '' });
  const [newSchedule, setNewSchedule] = useState({
    professional_id: 1,
    day_of_week: 0,
    start_time: '08:00',
    end_time: '17:00',
    break_start: '12:00',
    break_end: '13:00',
  });

  const publicUrl = `${window.location.origin}/reservar/${user?.business?.slug || ''}`;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const loadData = async () => {
    try {
      const [analyticsRes, apptRes, branchRes, srvRes, profRes] = await Promise.all([
        api.get('/api/manage/analytics/overview'),
        api.get('/api/manage/appointments', { params: filterDate ? { target_date: filterDate } : {} }),
        api.get('/api/manage/branches'),
        api.get('/api/manage/services'),
        api.get('/api/manage/professionals'),
      ]);
      setAnalytics(analyticsRes.data);
      setAppointments(apptRes.data);
      setBranches(branchRes.data);
      setServices(srvRes.data);
      setProfessionals(profRes.data);

      if (branchRes.data.length > 0) {
        setNewProf((prev) => ({ ...prev, branch_id: branchRes.data[0].id }));
      }
      if (profRes.data.length > 0 && !newSchedule.professional_id) {
        setNewSchedule((prev) => ({ ...prev, professional_id: profRes.data[0].id }));
      }
    } catch (err) {
      console.error('Error cargando datos del dashboard', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterDate]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appt) => {
      const matchesStatus = statusFilter === 'ALL' || appt.status === statusFilter;
      const matchesProf = profFilter === 'ALL' || String(appt.professional_id) === profFilter;
      const matchesSearch =
        appt.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        appt.client_phone.includes(searchQuery) ||
        appt.client_email.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesProf && matchesSearch;
    });
  }, [appointments, searchQuery, statusFilter, profFilter]);

  const exportToCSV = () => {
    const headers = ['ID', 'Fecha', 'Cliente', 'Telefono', 'Email', 'Estado'];
    const rows = filteredAppointments.map((a) => [
      a.id,
      new Date(a.start_datetime).toLocaleString('es-CO'),
      `"${a.client_name}"`,
      a.client_phone,
      a.client_email,
      a.status,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `reporte_citas_${user?.business?.slug || 'agendapro'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Reporte CSV descargado');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    showToast('Enlace público copiado');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStatusChange = async (id: number, status: string) => {
    await api.patch(`/api/manage/appointments/${id}/status`, { status });
    showToast(`Cita actualizada a ${status}`);
    loadData();
  };

  const handleRescheduleAppointment = async (appointmentId: number, newStartIso: string) => {
    try {
      await api.patch(`/api/manage/appointments/${appointmentId}/reschedule`, {
        start_datetime: newStartIso,
      });
      showToast('Cita reprogramada correctamente');
      loadData();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'No se pudo mover la cita a ese horario');
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/manage/services', newService);
    setNewService({ name: '', description: '', duration_minutes: 30, price: 20000 });
    showToast('Servicio agregado al catálogo');
    loadData();
  };

  const handleCreateProfessional = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/manage/professionals', newProf);
    setNewProf({ branch_id: branches[0]?.id || 1, display_name: '', specialty: '' });
    showToast('Profesional registrado');
    loadData();
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/manage/professionals/${newSchedule.professional_id}/schedules`, {
      day_of_week: Number(newSchedule.day_of_week),
      start_time: `${newSchedule.start_time}:00`,
      end_time: `${newSchedule.end_time}:00`,
      break_start: newSchedule.break_start ? `${newSchedule.break_start}:00` : null,
      break_end: newSchedule.break_end ? `${newSchedule.break_end}:00` : null,
    });
    showToast('Horario laboral asignado');
    loadData();
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      CONFIRMED: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
      PENDING: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      COMPLETED: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
      CANCELLED: 'bg-red-500/15 text-red-300 border-red-400/30',
    };
    return styles[status] || 'bg-zinc-800 text-zinc-300 border-zinc-700';
  };

  const getServiceObj = (serviceId: number) => services.find((s) => s.id === serviceId);
  const getProfObj = (profId: number) => professionals.find((p) => p.id === profId);

  return (
    <div className="min-h-screen bg-[#06060a] text-zinc-100 pb-28 relative overflow-x-hidden">
      {/* Grilla Arquitectónica + Iluminación Mesh Ambiental */}
      <div className="pointer-events-none fixed inset-0 bg-architectural-grid" />
      <div className="pointer-events-none fixed -top-24 left-1/4 w-[650px] h-[300px] bg-gradient-to-r from-indigo-600/20 via-fuchsia-600/15 to-cyan-500/20 blur-[110px] rounded-full" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 w-[500px] h-[250px] bg-gradient-to-r from-emerald-500/10 to-indigo-600/15 blur-[110px] rounded-full" />

      <CommandPalette
        onNavigateTab={setActiveTab}
        onCopyLink={handleCopyLink}
        onExportCSV={exportToCSV}
        publicUrl={publicUrl}
      />

      <AppointmentDrawer
        appointment={selectedAppt}
        service={selectedAppt ? getServiceObj(selectedAppt.service_id) : null}
        professional={selectedAppt ? getProfObj(selectedAppt.professional_id) : null}
        businessName={user?.business?.name || 'AgendaPro'}
        onClose={() => setSelectedAppt(null)}
        onStatusChange={handleStatusChange}
      />

      <QuickBookingModal
        open={quickBookOpen}
        slug={user?.business?.slug || ''}
        branches={branches}
        services={services}
        professionals={professionals}
        onClose={() => setQuickBookOpen(false)}
        onSuccess={() => {
          showToast('Cita registrada en la agenda');
          loadData();
        }}
      />

      {/* DYNAMIC ISLAND SUPERIOR */}
      <header className="sticky top-4 z-30 px-4 flex justify-center">
        <motion.div
          layout
          className="relative w-full max-w-6xl px-4 py-2.5 rounded-2xl bg-[#0e0e16]/80 border border-white/[0.1] backdrop-blur-2xl shadow-[0_10px_40px_rgba(0,0,0,0.6)] flex items-center justify-between gap-3"
        >
          <div className="pointer-events-none absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent" />

          {/* Marca del Tenant */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-white capitalize">
                  {user?.business?.name || 'AgendaPro'}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE
                </span>
              </div>
              <span className="text-[11px] text-zinc-400 hidden sm:block capitalize">
                Espacio Operativo · {user?.full_name}
              </span>
            </div>
          </div>

          {/* Notificación Dinámica Central */}
          <AnimatePresence mode="wait">
            {toast ? (
              <motion.div
                key="toast"
                initial={{ opacity: 0, scale: 0.9, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -6 }}
                className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold flex items-center gap-2"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                {toast}
              </motion.div>
            ) : (
              <motion.div
                key="pill"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs text-zinc-300"
              >
                <span className="text-zinc-500">Portal:</span>
                <span className="font-mono text-[11px] text-indigo-300 truncate max-w-[220px]">
                  /reservar/{user?.business?.slug}
                </span>
                <button
                  onClick={handleCopyLink}
                  className="p-1 rounded-md hover:bg-white/10 text-zinc-300 cursor-pointer"
                  title="Copiar enlace"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Acciones Derecha */}
          <div className="flex items-center gap-2">
            <button
              onClick={exportToCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-zinc-200 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={logout}
              title="Cerrar sesión"
              className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </header>

      {/* LIENZO PRINCIPAL DE PANTALLA COMPLETA */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            {/* VISTA 1: BENTO GRID & MOTOR 3D */}
            {activeTab === 'analytics' && (
              <BentoOverview
                analytics={analytics}
                business={user?.business}
                appointments={appointments}
                onGoToAppointments={() => setActiveTab('appointments')}
              />
            )}

            {/* VISTA 2: AGENDA Y CONTROL DE CITAS */}
            {activeTab === 'appointments' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0e0e16]/90 p-4 rounded-3xl border border-white/[0.09] backdrop-blur-xl">
                  <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10">
                    <button
                      onClick={() => setApptViewMode('calendar')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        apptViewMode === 'calendar'
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" /> Calendario
                    </button>
                    <button
                      onClick={() => setApptViewMode('table')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        apptViewMode === 'table'
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" /> Lista
                    </button>
                  </div>

                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-indigo-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Buscar cliente por nombre, teléfono o correo..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-black/50 border border-white/10 rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={profFilter}
                      onChange={(e) => setProfFilter(e.target.value)}
                      className="px-3 py-1.5 bg-black/50 border border-white/10 rounded-xl text-xs text-zinc-200 outline-none"
                    >
                      <option value="ALL">Todos los especialistas</option>
                      {professionals.map((p) => (
                        <option key={p.id} value={String(p.id)}>
                          {p.display_name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-1.5 bg-black/50 border border-white/10 rounded-xl text-xs text-zinc-200 outline-none"
                    >
                      <option value="ALL">Todos los estados</option>
                      <option value="CONFIRMED">Confirmadas</option>
                      <option value="COMPLETED">Completadas</option>
                      <option value="CANCELLED">Canceladas</option>
                    </select>

                    {apptViewMode === 'table' && (
                      <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="px-3 py-1.5 bg-black/50 border border-white/10 rounded-xl text-xs text-zinc-200 outline-none"
                      />
                    )}
                  </div>
                </div>

                {apptViewMode === 'calendar' ? (
                  <ScheduleGridView
                    appointments={filteredAppointments}
                    services={services}
                    professionals={professionals}
                    onSelectAppointment={(appt) => setSelectedAppt(appt)}
                    onRescheduleAppointment={handleRescheduleAppointment}
                  />
                ) : filteredAppointments.length === 0 ? (
                  <div className="bg-[#0e0e16] rounded-3xl border border-white/[0.08] p-14 text-center">
                    <Calendar className="w-10 h-10 text-indigo-400/60 mx-auto mb-3" />
                    <p className="text-sm font-medium text-zinc-300">No hay citas que coincidan</p>
                  </div>
                ) : (
                  <div className="bg-[#0e0e16] rounded-3xl border border-white/[0.08] overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-white/[0.03] border-b border-white/[0.08] text-indigo-200/70 text-xs uppercase tracking-wider">
                        <tr>
                          <th className="py-3.5 px-4">Fecha y Hora</th>
                          <th className="py-3.5 px-4">Cliente</th>
                          <th className="py-3.5 px-4">Servicio / Especialista</th>
                          <th className="py-3.5 px-4">Estado</th>
                          <th className="py-3.5 px-4 text-right">Ficha</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredAppointments.map((appt) => (
                          <tr
                            key={appt.id}
                            onClick={() => setSelectedAppt(appt)}
                            className="hover:bg-indigo-500/[0.07] transition cursor-pointer"
                          >
                            <td className="py-3.5 px-4 font-semibold text-white whitespace-nowrap">
                              {new Date(appt.start_datetime).toLocaleString('es-CO', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <UserAvatar name={appt.client_name} size="sm" />
                                <div>
                                  <div className="font-semibold text-zinc-100 capitalize">{appt.client_name}</div>
                                  <div className="text-xs text-zinc-400">{appt.client_phone}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="text-cyan-300 text-xs font-semibold">
                                {getServiceObj(appt.service_id)?.name || 'Servicio'}
                              </div>
                              <div className="text-xs text-zinc-400 capitalize">
                                {getProfObj(appt.professional_id)?.display_name || 'Especialista'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusBadge(
                                  appt.status
                                )}`}
                              >
                                {appt.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right text-xs text-pink-400 font-semibold">
                              Abrir ficha →
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* VISTA 3: SERVICIOS */}
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleCreateService}
                  className="bg-[#0e0e16]/90 p-6 rounded-3xl border border-violet-500/25 space-y-4 h-fit backdrop-blur-xl"
                >
                  <h2 className="font-bold text-white text-sm flex items-center gap-2">
                    <Plus className="w-4 h-4 text-violet-400" /> Crear Nuevo Servicio
                  </h2>
                  <input
                    required
                    placeholder="Nombre del servicio"
                    value={newService.name}
                    onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white focus:border-violet-500 outline-none"
                  />
                  <input
                    placeholder="Descripción breve"
                    value={newService.description}
                    onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white focus:border-violet-500 outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-zinc-400 mb-1 block">Duración (min)</label>
                      <input
                        type="number"
                        min={5}
                        required
                        value={newService.duration_minutes}
                        onChange={(e) =>
                          setNewService({ ...newService, duration_minutes: Number(e.target.value) })
                        }
                        className="w-full px-3.5 py-2 bg-black/50 border border-white/10 rounded-xl text-sm text-white focus:border-violet-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400 mb-1 block">Precio ($)</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={newService.price}
                        onChange={(e) => setNewService({ ...newService, price: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 bg-black/50 border border-white/10 rounded-xl text-sm text-white focus:border-violet-500 outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 text-white py-2.5 rounded-xl text-sm font-bold transition cursor-pointer shadow-lg shadow-violet-600/20"
                  >
                    Guardar servicio
                  </button>
                </form>

                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit">
                  {services.map((srv) => (
                    <div
                      key={srv.id}
                      className="bg-[#0e0e16]/90 p-5 rounded-3xl border border-white/[0.08] hover:border-violet-400/40 transition"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-bold text-white text-sm capitalize">{srv.name}</h3>
                        <span className="font-extrabold text-emerald-400 text-sm">
                          ${Number(srv.price).toLocaleString('es-CO')}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1.5">
                        {srv.description || 'Sin descripción'}
                      </p>
                      <div className="mt-4 pt-3 border-t border-white/[0.07] text-xs font-medium text-indigo-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" /> {srv.duration_minutes} minutos
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VISTA 4: EQUIPO Y TURNOS */}
            {activeTab === 'team' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-6">
                  <form
                    onSubmit={handleCreateProfessional}
                    className="bg-[#0e0e16]/90 p-6 rounded-3xl border border-emerald-500/25 space-y-4"
                  >
                    <h2 className="font-bold text-white text-sm flex items-center gap-2">
                      <Plus className="w-4 h-4 text-emerald-400" /> Agregar Especialista
                    </h2>
                    <select
                      value={newProf.branch_id}
                      onChange={(e) => setNewProf({ ...newProf, branch_id: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white outline-none"
                    >
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      placeholder="Nombre del profesional"
                      value={newProf.display_name}
                      onChange={(e) => setNewProf({ ...newProf, display_name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white outline-none"
                    />
                    <input
                      placeholder="Especialidad"
                      value={newProf.specialty}
                      onChange={(e) => setNewProf({ ...newProf, specialty: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white outline-none"
                    />
                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white py-2.5 rounded-xl text-sm font-bold transition cursor-pointer shadow-lg shadow-emerald-600/20"
                    >
                      Registrar especialista
                    </button>
                  </form>

                  <form
                    onSubmit={handleAddSchedule}
                    className="bg-[#0e0e16]/90 p-6 rounded-3xl border border-cyan-500/25 space-y-4"
                  >
                    <h2 className="font-bold text-white text-sm flex items-center gap-2">
                      <Clock className="w-4 h-4 text-cyan-400" /> Asignar Horario Laboral
                    </h2>
                    <select
                      value={newSchedule.professional_id}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, professional_id: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white outline-none"
                    >
                      {professionals.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.display_name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newSchedule.day_of_week}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, day_of_week: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white outline-none"
                    >
                      {DAYS.map((day, idx) => (
                        <option key={idx} value={idx}>
                          {day}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-zinc-400">Entrada</label>
                        <input
                          type="time"
                          value={newSchedule.start_time}
                          onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-zinc-400">Salida</label>
                        <input
                          type="time"
                          value={newSchedule.end_time}
                          onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-zinc-400">Inicio Almuerzo</label>
                        <input
                          type="time"
                          value={newSchedule.break_start}
                          onChange={(e) => setNewSchedule({ ...newSchedule, break_start: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-zinc-400">Fin Almuerzo</label>
                        <input
                          type="time"
                          value={newSchedule.break_end}
                          onChange={(e) => setNewSchedule({ ...newSchedule, break_end: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-black/50 border border-white/10 rounded-xl text-sm text-white"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-white text-zinc-950 hover:bg-zinc-200 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer"
                    >
                      Agregar turno
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  {professionals.map((prof) => (
                    <div
                      key={prof.id}
                      className="bg-[#0e0e16]/90 p-5 rounded-3xl border border-white/[0.08]"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <UserAvatar name={prof.display_name} size="lg" />
                        <div>
                          <h3 className="font-bold text-white capitalize">{prof.display_name}</h3>
                          <p className="text-xs text-emerald-300/80 capitalize">{prof.specialty || 'Especialista'}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {prof.schedules?.length > 0 ? (
                          prof.schedules.map((sch: any) => (
                            <span
                              key={sch.id}
                              className="text-xs bg-indigo-500/10 border border-indigo-400/25 text-zinc-200 px-3 py-1.5 rounded-xl"
                            >
                              <strong className="text-cyan-300">{DAYS[sch.day_of_week]}:</strong>{' '}
                              {sch.start_time.slice(0, 5)} - {sch.end_time.slice(0, 5)}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-amber-400">Sin horarios configurados</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* DOCK FLOTANTE INFERIOR */}
      <FloatingDock
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onNewBooking={() => setQuickBookOpen(true)}
        publicUrl={publicUrl}
        counts={{
          appointments: appointments.length,
          services: services.length,
          team: professionals.length,
        }}
      />
    </div>
  );
}