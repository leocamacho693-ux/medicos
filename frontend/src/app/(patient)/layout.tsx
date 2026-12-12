'use client';

import React from 'react';
import { PatientSidebar } from '@/components/shared/PatientSidebar';
import { TopNavbar } from '@/components/shared/TopNavbar';
import { useAuth } from '@/hooks/useAuth';

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth(['PATIENT', 'ADMIN']);

  if (isLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-300">Cargando Portal de Paciente...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors overflow-x-hidden">
      <PatientSidebar />
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-x-hidden">
        <TopNavbar />
        <main className="flex-1 p-3 sm:p-6 overflow-y-auto overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
