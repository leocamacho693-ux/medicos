'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  CalendarCheck,
  Pill,
  FileSearch,
  CreditCard,
  HeartPulse,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/store/sidebarStore';

const navItems = [
  { label: 'Mi Salud / Resumen', href: '/portal', icon: Home },
  { label: 'Mis Citas Médicas', href: '/mis-citas', icon: CalendarCheck },
  { label: 'Mis Recetas y Récipes', href: '/mis-recetas', icon: Pill },
  { label: 'Estudios y Rayos X', href: '/mis-estudios', icon: FileSearch },
  { label: 'Pagos y Facturas', href: '/pagos', icon: CreditCard },
];

export function PatientSidebar() {
  const pathname = usePathname();
  const { isOpen, closeSidebar } = useSidebarStore();

  useEffect(() => {
    closeSidebar();
  }, [pathname, closeSidebar]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'w-72 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed lg:sticky top-0 text-slate-300 z-50 transition-transform duration-300 ease-in-out shrink-0',
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center text-white shadow-md shadow-teal-600/30 shrink-0">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base leading-tight tracking-tight">Médico al Día</h1>
              <p className="text-[11px] text-teal-400 font-medium">Portal del Paciente</p>
            </div>
          </div>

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
            Mi Historia Clínica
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
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                )}
              >
                <Icon className={cn('w-4 h-4', isActive ? 'text-white' : 'text-slate-400')} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Patient Support Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-xs">
          <p className="font-semibold text-slate-300 text-[11px]">¿Necesitas Ayuda?</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Soporte médico 24/7 disponible</p>
          <p className="text-[10px] text-teal-400 font-mono mt-1">+54 800-MED-CONNECT</p>
        </div>
      </aside>
    </>
  );
}
