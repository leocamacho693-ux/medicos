'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldAlert,
  Users,
  CreditCard,
  KeyRound,
  Activity,
  Layers,
  ArrowUpRight,
  ExternalLink,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/store/sidebarStore';

const adminNavItems = [
  { label: 'Monitoreo de Doctores', href: '/admin', icon: Users },
  { label: 'Facturación & MRR SaaS', href: '/admin?section=billing', icon: CreditCard },
  { label: 'Auditoría de Firmas FIDO2', href: '/admin?section=security', icon: KeyRound },
  { label: 'Métricas & Tráfico', href: '/admin?section=metrics', icon: Activity },
];

export function AdminSidebar() {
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
          'w-72 lg:w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-screen fixed lg:sticky top-0 text-slate-300 z-50 transition-transform duration-300 ease-in-out shrink-0',
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/30">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-white text-sm leading-tight tracking-tight flex items-center space-x-1.5">
                <span>Médico al Día</span>
                <span className="text-[9px] bg-indigo-500 text-white px-1.5 py-0.2 rounded font-bold uppercase tracking-wider">
                  SaaS
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 font-medium">Panel de SuperAdmin</p>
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

      {/* Nav Menu */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Supervisión de Plataforma
        </div>

        {adminNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href === '/admin' && pathname.startsWith('/admin'));

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={closeSidebar}
              className={cn(
                'flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all',
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              )}
            >
              <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-white' : 'text-slate-400')} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        {/* Separator */}
        <div className="pt-6 pb-2 px-3 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          <span>Acceso a Portales Externos</span>
          <Layers className="w-3.5 h-3.5 text-slate-600" />
        </div>

        <Link
          href="/dashboard"
          className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-sky-400 transition group border border-slate-900 hover:border-slate-800"
        >
          <div className="flex items-center space-x-2.5">
            <span className="w-2 h-2 rounded-full bg-sky-500" />
            <span>Portal del Médico</span>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
        </Link>

        <Link
          href="/portal"
          className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-emerald-400 transition group border border-slate-900 hover:border-slate-800"
        >
          <div className="flex items-center space-x-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Portal del Paciente</span>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
        </Link>
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/80 text-[11px] text-slate-500 space-y-1">
        <div className="flex items-center justify-between text-slate-400">
          <span className="font-semibold">Plataforma SaaS</span>
          <span className="text-[10px] text-emerald-400 font-mono">v2.4 Online</span>
        </div>
        <p className="text-[10px] text-slate-500">Cifrado de Extremo a Extremo</p>
      </div>
    </aside>
  </>
);
}
