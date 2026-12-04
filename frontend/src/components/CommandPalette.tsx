import React, { useEffect, useState } from 'react';
import {
  Search,
  BarChart3,
  Calendar,
  Briefcase,
  Users,
  Copy,
  ExternalLink,
  Download,
  X,
} from 'lucide-react';

interface CommandPaletteProps {
  onNavigateTab: (tab: 'analytics' | 'appointments' | 'services' | 'team') => void;
  onCopyLink: () => void;
  onExportCSV: () => void;
  publicUrl: string;
}

export default function CommandPalette({
  onNavigateTab,
  onCopyLink,
  onExportCSV,
  publicUrl,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  if (!open) return null;

  const actions = [
    {
      label: 'Ir a Analítica & Motor 3D',
      icon: BarChart3,
      shortcut: 'G A',
      run: () => onNavigateTab('analytics'),
    },
    {
      label: 'Ver Agenda y Control de Citas',
      icon: Calendar,
      shortcut: 'G C',
      run: () => onNavigateTab('appointments'),
    },
    {
      label: 'Gestionar Catálogo de Servicios',
      icon: Briefcase,
      shortcut: 'G S',
      run: () => onNavigateTab('services'),
    },
    {
      label: 'Administrar Equipo y Turnos Laborales',
      icon: Users,
      shortcut: 'G E',
      run: () => onNavigateTab('team'),
    },
    {
      label: 'Copiar enlace público de reservas',
      icon: Copy,
      shortcut: 'C L',
      run: onCopyLink,
    },
    {
      label: 'Descargar reporte de citas en CSV',
      icon: Download,
      shortcut: 'E X',
      run: onExportCSV,
    },
    {
      label: 'Abrir portal público en nueva pestaña',
      icon: ExternalLink,
      shortcut: 'O P',
      run: () => window.open(publicUrl, '_blank'),
    },
  ];

  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#111113] border border-zinc-700/80 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center px-4 border-b border-zinc-800">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Escribe un comando o busca una sección..."
            className="w-full bg-transparent px-3 py-3.5 text-sm text-white placeholder-zinc-500 focus:outline-none"
          />
          <button
            onClick={() => setOpen(false)}
            className="text-zinc-500 hover:text-zinc-300 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-2 max-h-72 overflow-y-auto space-y-1">
          {filtered.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-6">Sin comandos coincidentes</p>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    item.run();
                    setOpen(false);
                    setQuery('');
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs text-zinc-200 hover:bg-indigo-600/20 hover:text-white transition cursor-pointer group"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-zinc-400 group-hover:text-indigo-400" />
                    {item.label}
                  </span>
                  <kbd className="text-[10px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                    {item.shortcut}
                  </kbd>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}