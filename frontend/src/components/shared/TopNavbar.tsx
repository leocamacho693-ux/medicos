'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, User, Bell, Sun, Moon, Camera, Building2, Menu } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useMedicalCenterStore } from '@/store/medicalCenterStore';
import { useSidebarStore } from '@/store/sidebarStore';
import { Badge } from '@/components/ui/badge';
import { DoctorProfileModal } from '@/components/clinical/DoctorProfileModal';

export function TopNavbar() {
  const router = useRouter();
  const { user, setUser, logout } = useAuthStore();
  const { theme, toggleTheme, initTheme } = useThemeStore();
  const { activeCenter, setActiveCenter, centers } = useMedicalCenterStore();
  const { toggleSidebar } = useSidebarStore();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  // Sanitize /assistant.jpg from user profile if cached in localStorage: doctor avatar is separate from AI assistant
  useEffect(() => {
    if (user?.avatarUrl === '/assistant.jpg') {
      setUser({ ...user, avatarUrl: '' } as any);
    }
  }, [user, setUser]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Valid avatar if not empty and not the virtual assistant cartoon
  const hasAvatar = Boolean(
    user?.avatarUrl &&
    user.avatarUrl.trim() !== '' &&
    user.avatarUrl !== '/assistant.jpg'
  );

  return (
    <>
      <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs transition-colors">
        {/* Search or Page Context / Medical Center Selector */}
        <div className="flex items-center space-x-2">
          {/* Mobile Menu Button - Highly Visible with "Menú" text */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="lg:hidden flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white font-black text-xs rounded-xl shadow-md shadow-sky-600/30 border border-sky-400/30 transition-all active:scale-95 shrink-0 cursor-pointer"
            title="Abrir Menú Principal de Navegación"
          >
            <Menu className="w-4 h-4 stroke-[2.5]" />
            <span className="tracking-wide">Menú</span>
          </button>

          <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 hidden sm:inline" />
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden lg:inline">Centro / Consultorio:</span>
          <select
            value={activeCenter}
            onChange={(e) => setActiveCenter(e.target.value)}
            className="text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 focus:ring-2 focus:ring-sky-500 focus:outline-hidden cursor-pointer max-w-[130px] xs:max-w-[180px] sm:max-w-[280px] truncate"
            title="Seleccionar Centro Hospitalario o Consultorio Médico"
          >
            <option value="ALL">🏥 Todos los Centros y Consultorios</option>
            {centers.map((c) => (
              <option key={c} value={c}>
                {c.startsWith('Consultorio') ? '🩺' : '🏥'} {c}
              </option>
            ))}
          </select>
          <Badge variant="outline" className="hidden sm:inline-flex text-[10px] bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
            En Línea
          </Badge>
        </div>

        {/* User Actions */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Dark / Light Mode Switcher Button */}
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

          {/* Notification Bell */}
          <button
            className="relative p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Notificaciones"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-500" />
          </button>

          {/* User Profile Pill */}
          {user ? (
            <div className="flex items-center space-x-3 pl-2 border-l border-slate-200 dark:border-slate-700">
              {/* Doctor Avatar / Initials Button (Opens Profile Modal) */}
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                className="flex items-center space-x-2.5 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition text-left group border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                title="Editar foto de perfil y datos médicos"
              >
                <div className="relative">
                  {hasAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.avatarUrl}
                      alt={user.firstName}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-sky-500/30 group-hover:ring-sky-500 transition shadow-xs"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs ring-2 ring-slate-300 dark:ring-slate-700 group-hover:ring-sky-500 transition shadow-xs">
                      {(user.firstName?.[0] || 'J') + (user.lastName?.[0] || 'O')}
                    </div>
                  )}

                  {/* Camera Icon Overlay */}
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:text-sky-600 group-hover:border-sky-500 transition shadow-xs">
                    <Camera className="w-2.5 h-2.5" />
                  </span>
                </div>

                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight group-hover:text-sky-600 transition flex items-center space-x-1">
                    <span>
                      {user.firstName} {user.lastName}
                    </span>
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {user.role === 'DOCTOR' ? 'Médico Especialista' : 'Paciente Registrado'}
                  </p>
                </div>
              </button>

              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition ml-1"
                title="Cerrar Sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-slate-400" />
              <span className="text-xs text-slate-500">Invitado</span>
            </div>
          )}
        </div>
      </header>

      {/* Doctor Profile & Photo Compressor Modal */}
      <DoctorProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </>
  );
}
