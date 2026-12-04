import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    business_name: '',
    category: 'Salud y Bienestar',
    phone: '',
    branch_name: 'Sede Principal',
    address: '',
    city: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/api/auth/register', form);
      loginSuccess(res.data.access_token, res.data.user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'No se pudo completar el registro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 flex items-center justify-center p-4 py-10 relative">
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_60%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 max-w-2xl w-full bg-[#111113] rounded-2xl border border-zinc-800/90 p-8 shadow-2xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 mb-6 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver al inicio
        </Link>

        <div className="flex items-center justify-center gap-2.5 mb-4">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Calendar className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">AgendaPro</span>
        </div>

        <h1 className="text-lg font-semibold text-white text-center mb-1">
          Crea tu cuenta empresarial
        </h1>
        <p className="text-xs text-zinc-400 text-center mb-6">
          Configura tu negocio y comienza a recibir reservas en minutos
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                1. Datos del Administrador
              </h2>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Nombre completo
              </label>
              <input
                name="full_name"
                required
                value={form.full_name}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Correo electrónico
              </label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-indigo-500 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Contraseña (mínimo 6 caracteres)
              </label>
              <input
                type="password"
                name="password"
                minLength={6}
                required
                value={form.password}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-indigo-500 outline-none"
              />
            </div>

            <div className="md:col-span-2 pt-2 border-t border-zinc-800/80">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                2. Información del Negocio y Sede
              </h2>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Nombre del negocio
              </label>
              <input
                name="business_name"
                required
                value={form.business_name}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Categoría</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-indigo-500 outline-none"
              >
                <option value="Salud y Bienestar">Salud y Bienestar</option>
                <option value="Barbería y Estética">Barbería y Estética</option>
                <option value="Consultorio Médico / Dental">Consultorio Médico / Dental</option>
                <option value="Deporte y Entrenamiento">Deporte y Entrenamiento</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Teléfono / WhatsApp
              </label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Ciudad</label>
              <input
                name="city"
                required
                value={form.city}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-indigo-500 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Dirección de la sede principal
              </label>
              <input
                name="address"
                required
                value={form.address}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-sm transition disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/20"
          >
            {loading ? 'Creando espacio de trabajo...' : 'Registrar negocio y entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-500">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-indigo-400 font-medium hover:text-indigo-300">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}