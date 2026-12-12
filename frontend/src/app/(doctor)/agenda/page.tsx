'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Video,
  User,
  CheckCircle2,
  XCircle,
  Stethoscope,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppointments, useUpdateAppointmentStatus } from '@/hooks/useAppointments';
import { formatDate, formatDateTime, translateAppointmentStatus } from '@/lib/utils';
import { AppointmentStatus } from '@/types';

export default function DoctorAgendaPage() {
  const [filterStatus, setFilterStatus] = useState<AppointmentStatus | 'ALL'>('ALL');
  const { data: appointments, isLoading } = useAppointments(
    filterStatus === 'ALL' ? undefined : filterStatus
  );
  const updateStatus = useUpdateAppointmentStatus();

  const handleStatusChange = (id: string, newStatus: AppointmentStatus) => {
    updateStatus.mutate({ id, status: newStatus });
  };

  const statusFilters = [
    { value: 'ALL', label: 'Todos los turnos' },
    { value: 'CONFIRMED', label: 'Confirmados' },
    { value: 'IN_PROGRESS', label: 'En Consulta' },
    { value: 'COMPLETED', label: 'Completados' },
    { value: 'CANCELLED', label: 'Cancelados' },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Agenda de Turnos y Consultas</h2>
          <p className="text-sm text-slate-500">
            Control de citas presenciales, teleconsultas y estado en sala de espera
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 bg-white p-1 rounded-lg border border-slate-200">
          {statusFilters.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilterStatus(tab.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                filterStatus === tab.value
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0 divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-400">Cargando agenda médica...</div>
          ) : appointments?.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No hay citas registradas para este filtro.
            </div>
          ) : (
            appointments?.map((app) => (
              <div
                key={app.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/80 transition"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-14 h-14 rounded-xl bg-sky-50 border border-sky-100 flex flex-col items-center justify-center text-sky-900 flex-shrink-0">
                    <span className="text-[10px] font-bold uppercase">
                      {new Date(app.dateTime).toLocaleDateString('es-ES', { month: 'short' })}
                    </span>
                    <span className="text-lg font-black leading-none">
                      {new Date(app.dateTime).getDate()}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {new Date(app.dateTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-base font-bold text-slate-900">
                        {app.patient?.user?.firstName} {app.patient?.user?.lastName}
                      </h4>
                      <Badge
                        variant={
                          app.status === 'COMPLETED'
                            ? 'success'
                            : app.status === 'CONFIRMED'
                            ? 'medical'
                            : app.status === 'CANCELLED'
                            ? 'destructive'
                            : 'warning'
                        }
                        className="text-[10px]"
                      >
                        {translateAppointmentStatus(app.status)}
                      </Badge>

                      {app.type === 'TELEMEDICINE' ? (
                        <span className="inline-flex items-center text-[10px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded font-medium">
                          <Video className="w-3 h-3 mr-1" /> Telemedicina
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-medium">
                          Presencial
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 mt-1">
                      <strong>Motivo:</strong> {app.reason}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Doc. Identidad: {app.patient?.identificationNumber} • Duración estimada: {app.durationMinutes} min
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end md:self-center">
                  {/* Status Changers */}
                  {app.status === 'CONFIRMED' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(app.id, 'IN_PROGRESS')}
                      className="h-8 text-xs text-sky-700 border-sky-200 hover:bg-sky-50"
                    >
                      Llamar a Consulta
                    </Button>
                  )}

                  {app.status === 'IN_PROGRESS' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(app.id, 'COMPLETED')}
                      className="h-8 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Finalizar Turno
                    </Button>
                  )}

                  {app.status !== 'CANCELLED' && app.status !== 'COMPLETED' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleStatusChange(app.id, 'CANCELLED')}
                      className="h-8 text-xs text-rose-600 hover:bg-rose-50"
                    >
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Cancelar
                    </Button>
                  )}

                  <Link href={`/consultas/${app.patientId}?appointmentId=${app.id}`}>
                    <Button size="sm" variant="medical" className="h-8 text-xs">
                      <Stethoscope className="w-3.5 h-3.5 mr-1" /> Ficha Clínica
                    </Button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
