'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Calendar,
  FileImage,
  DollarSign,
  Clock,
  ArrowRight,
  Video,
  CheckCircle2,
  Stethoscope,
  Activity,
  Plus,
  AlertCircle,
  CalendarPlus,
  CalendarCheck,
  Phone,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { useAppointments, useCreateAppointment, useUpdateAppointmentStatus } from '@/hooks/useAppointments';
import { usePatients } from '@/hooks/usePatients';
import { useAuthStore } from '@/store/authStore';
import { formatTime, formatDateTime, formatCurrency, translateAppointmentStatus } from '@/lib/utils';
import { api } from '@/lib/api';

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const { data: appointments, isLoading, refetch } = useAppointments();
  const { data: patientsData } = usePatients();
  const patientsList = patientsData?.patients || [];
  const createAppointment = useCreateAppointment();
  const updateStatusMutation = useUpdateAppointmentStatus();

  // Add Appointment Modal State
  const [isAddAppointmentOpen, setIsAddAppointmentOpen] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [dateTime, setDateTime] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [type, setType] = useState<'IN_PERSON' | 'TELEMEDICINE'>('IN_PERSON');
  const [reason, setReason] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const completedToday = appointments?.filter((a) => a.status === 'COMPLETED').length || 0;
  const pendingCount = appointments?.filter((a) => a.status === 'CONFIRMED' || a.status === 'PENDING').length || 0;

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!dateTime || !reason) {
      setModalError('Por favor complete la fecha, hora y motivo de consulta.');
      return;
    }

    const targetPatientId = patientId || patientsList[0]?.id;
    if (!targetPatientId) {
      setModalError('Primero registre un paciente en la sección de Pacientes.');
      return;
    }

    try {
      setIsSubmitting(true);
      await createAppointment.mutateAsync({
        doctorId: user?.doctorId || user?.doctorProfile?.id || 'doc-3',
        patientId: targetPatientId,
        dateTime: new Date(dateTime).toISOString(),
        type,
        reason,
        durationMinutes,
        notes,
      });

      setIsAddAppointmentOpen(false);
      setSuccessBanner('¡Cita médica agregada exitosamente a la agenda y sala de espera!');
      refetch();

      setTimeout(() => {
        setSuccessBanner(null);
      }, 5000);
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Error al agendar la cita. Verifique el horario.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Notification Banner */}
      {successBanner && (
        <div className="p-4 bg-emerald-950/70 border border-emerald-700/80 rounded-xl text-emerald-200 text-sm flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">{successBanner}</span>
          </div>
          <button
            onClick={() => setSuccessBanner(null)}
            className="text-emerald-400 hover:text-white font-bold text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Banner / Welcome with Action Buttons (Todos los cuadros iguales) */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Servicio de Consulta Externa
            </span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {new Date().toLocaleDateString('es-ES', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">Panel de Control Médico</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl">
            Bienvenido al sistema. Gestione su sala de espera, historias clínicas y emisión de documentos.
          </p>
        </div>

        {/* Action Buttons: Todos los 3 cuadros separados con espacio amplio */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 w-full xl:w-auto items-center">
          <button
            type="button"
            onClick={() => setIsAddAppointmentOpen(true)}
            className="w-full h-12 px-6 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/15 border border-emerald-500/40 flex items-center justify-center space-x-2.5 transition-all cursor-pointer whitespace-nowrap min-w-0 sm:min-w-[180px]"
          >
            <CalendarPlus className="w-5 h-5 shrink-0" />
            <span>Agregar Cita</span>
          </button>

          <Link href="/pacientes" className="block w-full">
            <button
              type="button"
              className="w-full h-12 px-6 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 active:scale-95 text-slate-800 dark:text-slate-200 font-bold text-sm rounded-xl border border-slate-300 dark:border-slate-700 shadow-sm flex items-center justify-center space-x-2.5 transition-all cursor-pointer whitespace-nowrap min-w-0 sm:min-w-[180px]"
            >
              <Users className="w-5 h-5 shrink-0 text-slate-600 dark:text-slate-400" />
              <span>Directorio de Pacientes</span>
            </button>
          </Link>

          <Link href="/visor-rx" className="block w-full">
            <button
              type="button"
              className="w-full h-12 px-6 bg-sky-600 hover:bg-sky-500 active:scale-95 text-white font-bold text-sm rounded-xl shadow-md shadow-sky-600/15 border border-sky-500/40 flex items-center justify-center space-x-2.5 transition-all cursor-pointer whitespace-nowrap min-w-0 sm:min-w-[180px]"
            >
              <FileImage className="w-5 h-5 shrink-0" />
              <span>Rayos X & Tomografías</span>
            </button>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pacientes en Agenda</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{appointments?.length || 0}</h3>
              <span className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold">{pendingCount} pendientes hoy</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Consultas Realizadas</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{completedToday}</h3>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">Historias archivadas</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Estudios Radiológicos</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">14</h3>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">2 informes pendientes</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <FileImage className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Honorarios del Período</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">$ 1,840</h3>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">+18% vs mes anterior</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Waiting Room & Appointments (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Sala de Espera y Próximas Consultas</h3>
            </div>
            <Link href="/agenda" className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline">
              Ver Agenda Completa &rarr;
            </Link>
          </div>

          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm">
            <CardContent className="p-0 divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <div className="p-12 text-center text-xs text-slate-400">Cargando sala de espera...</div>
              ) : !appointments || appointments.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-400 space-y-1.5">
                  <p className="font-semibold text-slate-600 dark:text-slate-300">No hay pacientes en sala de espera en este momento.</p>
                  <p className="text-[11px] text-slate-400">Las citas programadas del día aparecerán aquí automáticamente.</p>
                </div>
              ) : (
                appointments.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                  >
                    <div className="flex items-start space-x-3.5">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {app.patient?.user?.firstName?.[0] || 'P'}
                        {app.patient?.user?.lastName?.[0] || ''}
                      </div>

                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {app.patient?.user?.firstName} {app.patient?.user?.lastName}
                          </h4>
                          <Badge
                            variant={
                              app.status === 'COMPLETED'
                                ? 'success'
                                : app.status === 'CONFIRMED'
                                ? 'medical'
                                : 'warning'
                            }
                            className="text-[10px]"
                          >
                            {translateAppointmentStatus(app.status)}
                          </Badge>
                          {app.type === 'TELEMEDICINE' && (
                            <span className="inline-flex items-center text-[10px] text-purple-700 bg-purple-100 dark:bg-purple-950 dark:text-purple-300 px-1.5 py-0.5 rounded font-medium">
                              <Video className="w-3 h-3 mr-1" /> Telemedicina
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                          <strong className="text-slate-700 dark:text-slate-300">Motivo:</strong> {app.reason}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span>Fecha: {new Date(app.dateTime).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })} - {new Date(app.dateTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} • Doc. Identidad: {app.patient?.identificationNumber}</span>
                          {app.patient?.phone && (
                            <>
                              <span>•</span>
                              <a
                                href={`https://wa.me/${app.patient.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${app.patient?.user?.firstName || ''}, le escribimos de Médico al Día sobre su cita médica.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-semibold hover:underline"
                                title="Enviar mensaje por WhatsApp"
                              >
                                <Phone className="w-2.5 h-2.5 mr-0.5 text-emerald-600" />
                                <span>{app.patient.phone}</span>
                                <span className="ml-1 text-[8px] bg-emerald-100 text-emerald-700 px-1 py-0.2 rounded font-bold">WhatsApp</span>
                              </a>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-end sm:self-center">
                      {app.type === 'TELEMEDICINE' && app.meetingUrl && (
                        <a
                          href={app.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center h-8 px-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-xs font-semibold"
                        >
                          <Video className="w-3.5 h-3.5 mr-1" /> Entrar a Llamada
                        </a>
                      )}

                      <Link href={`/consultas/${app.patientId}?appointmentId=${app.id}`}>
                        <Button size="sm" variant="medical" className="h-8 text-xs bg-sky-600 hover:bg-sky-500 text-white">
                          <Stethoscope className="w-3.5 h-3.5 mr-1" /> Iniciar Consulta
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Clinical Side Widgets (1 col) */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Herramientas Rápidas</h3>
          </div>

          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-900 dark:text-white">Acciones Asistenciales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Link href="/visor-rx" className="block">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-sky-50/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 rounded-lg">
                      <FileImage className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Visor de Rayos X & TAC</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">Expediente digital de imagenología</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
              </Link>

              <Link href="/pacientes" className="block">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-sky-50/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 rounded-lg">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Buscar Historia Clínica</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">Por Documento de Identidad o nombre</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
              </Link>

              <Link href="/operaciones" className="block">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-sky-50/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-lg">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Cirugías & Quirófano</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">Programación de quirófano</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
              </Link>
            </CardContent>
          </Card>

          {/* Clinical Alert Card */}
          <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 rounded-xl text-amber-900 dark:text-amber-200 text-xs space-y-1">
            <span className="font-bold flex items-center">
              ⚠️ Recordatorio de Farmacovigilancia:
            </span>
            <p className="text-amber-800 dark:text-amber-300 text-[11px] leading-relaxed">
              Verifique antecedentes de hipersensibilidad a penicilina y AINEs en la historia de cada paciente antes de generar la prescripción médica.
            </p>
          </div>
        </div>
      </div>

      {/* Modal: Agregar Cita Médica */}
      {isAddAppointmentOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <CalendarPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Agendar Nueva Cita Médica</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Asigne el turno para consulta presencial o telemedicina</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddAppointmentOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateAppointment} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  Paciente a Consultar
                </label>
                <select
                  value={patientId || patientsList[0]?.id || ''}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="w-full h-10 px-3 rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500"
                >
                  {patientsList.length === 0 ? (
                    <option value="">No hay pacientes registrados aún</option>
                  ) : (
                    patientsList.map((p: any) => (
                      <option key={p.id} value={p.id}>
                        {p.user?.firstName} {p.user?.lastName} (Doc. Identidad: {p.identificationNumber})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    Fecha y Hora de la Cita
                  </label>
                  <Input
                    type="datetime-local"
                    required
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    className="h-10 bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    Modalidad de Atención
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full h-10 px-3 rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="IN_PERSON">Consulta Presencial en Consultorio</option>
                    <option value="TELEMEDICINE">Telemedicina / Video en Vivo</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    Duración Estimada
                  </label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value={15}>15 Minutos</option>
                    <option value={30}>30 Minutos (Estándar)</option>
                    <option value={45}>45 Minutos</option>
                    <option value={60}>60 Minutos (Consulta extendida)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    Médico Especialista Asignado
                  </label>
                  <Input
                    disabled
                    value={user ? `${user.firstName} ${user.lastName}` : 'Dr. Jesús Ovalles'}
                    className="h-10 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  Motivo de la Consulta / Síntoma Principal
                </label>
                <Input
                  required
                  placeholder="Ej. Chequeo de hipertensión, dolor torácico, control..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="h-10 bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  Notas Adicionales (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Instrucciones previas, ayuno o estudios solicitados..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2.5 border-t border-slate-200 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddAppointmentOpen(false)}
                  disabled={isSubmitting}
                  className="text-xs"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 shadow-md shadow-emerald-600/20"
                >
                  {isSubmitting ? 'Guardando turno...' : 'Confirmar y Agendar Cita'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
