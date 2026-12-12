'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, ShieldCheck, Sun, Moon, Bell, Database, Menu } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useSidebarStore } from '@/store/sidebarStore';
import { Badge } from '@/components/ui/badge';

export function AdminNavbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, initTheme } = useThemeStore();
  const { toggleSidebar } = useSidebarStore();

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs transition-colors">
      {/* Left Context */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Mobile Menu Button - Highly Visible with "Menú" text */}
        <button
          type="button"
          onClick={toggleSidebar}
          className="lg:hidden flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-black text-xs rounded-xl shadow-md shadow-indigo-600/30 border border-indigo-400/30 transition-all active:scale-95 shrink-0 cursor-pointer"
          title="Abrir Menú Principal"
        >
          <Menu className="w-4 h-4 stroke-[2.5]" />
          <span className="tracking-wide">Menú</span>
        </button>

        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 hidden sm:inline" />
          <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider truncate max-w-[150px] xs:max-w-none">
            Consola SaaS
          </span>
        </div>
        <Badge variant="outline" className="hidden sm:inline-flex text-[10px] bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
          Red Médica Operativa
        </Badge>
      </div>

      {/* Right Actions */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Dark / Light Mode */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center space-x-1.5 border border-slate-200 dark:border-slate-700 text-xs font-medium"
          title={theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden md:inline">Claro</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-slate-700" />
              <span className="hidden md:inline">Oscuro</span>
            </>
          )}
        </button>

        {/* Database indicator */}
        <div className="hidden md:flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
          <Database className="w-3.5 h-3.5 text-indigo-500" />
          <span>API 5000 / Web 3000</span>
        </div>

        {/* Admin User Profile */}
        <div className="flex items-center space-x-3 pl-3 border-l border-slate-200 dark:border-slate-700">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-800 text-white flex items-center justify-center font-bold text-xs ring-2 ring-indigo-500/30 shadow-xs">
            SA
          </div>

          <div className="text-left hidden sm:block">
            <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
              Super Administrador
            </p>
            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
              Control Maestro SaaS
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition ml-1"
            title="Cerrar Sesión de Administrador"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
