'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Users,
  Calendar,
  FileImage,
  DollarSign,
  Scissors,
  FileText,
  HeartPulse,
  ShieldCheck,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/store/sidebarStore';

const navItems = [
  { label: 'Control & Sala de Espera', href: '/dashboard', icon: Activity },
  { label: 'Historias Médicas & Pacientes', href: '/pacientes', icon: Users },
  { label: 'Agenda de Citas', href: '/agenda', icon: Calendar },
  { label: 'Récipes & Reposos (Imprimir)', href: '/recipes-reposos', icon: FileText },
  { label: 'Cirugías & Quirófano', href: '/operaciones', icon: Scissors },
  { label: 'Archivos Rayos X & TAC', href: '/visor-rx', icon: FileImage },
  { label: 'Control de Pagos & Finanzas', href: '/finanzas', icon: DollarSign },
];

export function DoctorSidebar() {
  const pathname = usePathname();
  const { isOpen, closeSidebar } = useSidebarStore();

  // Cerrar sidebar al cambiar de ruta en móviles
  useEffect(() => {
    closeSidebar();
  }, [pathname, closeSidebar]);

  return (
    <>
      {/* Telón de fondo oscuro para móviles cuando el panel está abierto */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Contenedor del Sidebar: Fijo en móviles (deslizable), estático en pantallas grandes */}
      <aside
        className={cn(
          'w-72 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed lg:sticky top-0 text-slate-300 z-50 transition-transform duration-300 ease-in-out shrink-0',
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center text-white shadow-md shadow-sky-600/30 shrink-0">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base leading-tight tracking-tight">Médico al Día</h1>
              <p className="text-[11px] text-sky-400 font-medium">Portal Médico Especialista</p>
            </div>
          </div>

          {/* Botón de cerrar visible solo en móviles */}
          <button
            type="button"
            onClick={closeSidebar}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Cerrar Menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Gestión Asistencial & Quirófano
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={closeSidebar}
                className={cn(
                  'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                )}
              >
                <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-white' : 'text-slate-400')} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Quick Help Footer */}
        <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 text-center">
          <span>Sesión Médica Segura • HL7 / DICOM</span>
        </div>
      </aside>
    </>
  );
}
