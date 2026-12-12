'use client';

import React, { useState, useEffect } from 'react';
import { DoctorSidebar } from '@/components/shared/DoctorSidebar';
import { TopNavbar } from '@/components/shared/TopNavbar';
import { VirtualMedicalAssistant } from '@/components/shared/VirtualMedicalAssistant';
import { useAuth } from '@/hooks/useAuth';
import { WifiOff } from 'lucide-react';

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth(['DOCTOR', 'ADMIN']);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  if (isLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-300">Cargando Entorno Clínico...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors overflow-x-hidden relative">
      {/* Aviso flotante de modo sin conexión */}
      {isOffline && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[9999] bg-amber-600/95 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg backdrop-blur-xs flex items-center space-x-1.5 animate-in slide-in-from-top duration-300 pointer-events-none">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Modo Sin Conexión • La aplicación permanece abierta y activa</span>
        </div>
      )}

      <DoctorSidebar />
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-x-hidden">
        <TopNavbar />
        <main className="flex-1 p-3 sm:p-6 overflow-y-auto overflow-x-hidden">{children}</main>
      </div>
      {/* Asistente Virtual Médico al Día */}
      <VirtualMedicalAssistant />
    </div>
  );
}
