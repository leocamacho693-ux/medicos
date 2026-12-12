'use client';

import React from 'react';
import Link from 'next/link';
import {
  CalendarCheck,
  Pill,
  FileSearch,
  CreditCard,
  Video,
  Download,
  AlertCircle,
  Clock,
  ArrowRight,
  HeartPulse,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useMyPatientProfile } from '@/hooks/usePatients';
import { formatDate, formatDateTime } from '@/lib/utils';

export default function PatientPortalDashboard() {
  const { data: patient, isLoading } = useMyPatientProfile();

  if (isLoading || !patient) {
    return (
      <div className="p-12 text-center text-xs text-slate-400">
        Cargando expediente personal de salud...
      </div>
    );
  }

  const upcomingAppointments = patient.appointments?.filter(
    (a) => a.status === 'CONFIRMED' || a.status === 'PENDING'
  ) || [];

  const latestPrescription = patient.prescriptions?.[0];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Portal Personal de Salud
          </span>
          <h2 className="text-2xl font-black mt-1">
            Hola, {patient.user?.firstName} {patient.user?.lastName}
          </h2>
          <p className="text-xs text-teal-100/90 mt-1">
            Doc. Identidad: {patient.identificationNumber} • Grupo Sanguíneo: <strong>{patient.bloodType || 'N/A'}</strong>
          </p>
        </div>

        <Link href="/mis-citas">
          <Button className="bg-white text-teal-900 hover:bg-teal-50 font-bold text-xs shadow-md">
            <CalendarCheck className="w-4 h-4 mr-1.5 text-teal-700" /> Agendar Nueva Cita
          </Button>
        </Link>
      </div>

      {/* Allergies and Chronic Alerts if any */}
      {(patient.allergies || patient.chronicConditions) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {patient.allergies && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>
                <strong>Alergias Registradas:</strong> {patient.allergies}
              </span>
            </div>
          )}
          {patient.chronicConditions && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                <strong>Patología de Base:</strong> {patient.chronicConditions}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Upcoming Appointments Card */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center space-x-2">
              <CalendarCheck className="w-4 h-4 text-teal-600" />
              <span>Próximas Citas Médicas</span>
            </CardTitle>
            <Link href="/mis-citas" className="text-xs text-teal-600 hover:underline font-semibold">
              Ver todas &rarr;
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 p-0">
            {upcomingAppointments.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No tiene citas pendientes programadas.
              </div>
            ) : (
              upcomingAppointments.map((app) => (
                <div key={app.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-slate-900">
                        {app.doctor?.user?.firstName} {app.doctor?.user?.lastName}
                      </span>
                      <span className="text-xs text-slate-500">({app.doctor?.specialty})</span>
                      <Badge variant="medical" className="text-[10px]">
                        Confirmada
                      </Badge>
                      {app.type === 'TELEMEDICINE' && (
                        <span className="inline-flex items-center text-[10px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded font-medium">
                          <Video className="w-3 h-3 mr-1" /> Telemedicina
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{app.reason}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 flex items-center">
                      <Clock className="w-3 h-3 mr-1" /> {formatDateTime(app.dateTime)}
                    </p>
                  </div>

                  {app.type === 'TELEMEDICINE' && app.meetingUrl && (
                    <a
                      href={app.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-xs font-semibold flex items-center space-x-1"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Ingresar a Sala</span>
                    </a>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Latest Active Prescription Card */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center space-x-2">
              <Pill className="w-4 h-4 text-sky-600" />
              <span>Último Récipe Activo</span>
            </CardTitle>
            <Link href="/mis-recetas" className="text-xs text-teal-600 hover:underline font-semibold">
              Ver todos
            </Link>
          </CardHeader>
          <CardContent>
            {latestPrescription ? (
              <div className="space-y-3">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 font-mono block">
                    N° {latestPrescription.code}
                  </span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">
                    {latestPrescription.doctor?.user?.firstName} {latestPrescription.doctor?.user?.lastName}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Vigente hasta: {formatDate(latestPrescription.validUntil)}
                  </p>

                  <div className="mt-2 pt-2 border-t border-slate-200 space-y-1">
                    {latestPrescription.items?.map((it, idx) => (
                      <div key={idx} className="text-xs text-slate-700">
                        • <strong>{it.medicationName}</strong> ({it.dosage})
                      </div>
                    ))}
                  </div>
                </div>

                <a
                  href={`http://localhost:5000/api/v1/documents/prescriptions/${latestPrescription.id}/pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full"
                >
                  <Button variant="outline" size="sm" className="w-full text-xs flex items-center justify-center space-x-1">
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar PDF Oficial</span>
                  </Button>
                </a>
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No tiene recetas emitidas recientemente.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/mis-recetas" className="block">
          <Card className="hover:border-teal-500 transition">
            <CardContent className="p-4 flex items-center space-x-3">
              <div className="p-2.5 bg-sky-100 text-sky-700 rounded-xl">
                <Pill className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Mis Récipes & Farmacia</h4>
                <p className="text-[11px] text-slate-500">Descargue prescripciones válidas</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/mis-estudios" className="block">
          <Card className="hover:border-teal-500 transition">
            <CardContent className="p-4 flex items-center space-x-3">
              <div className="p-2.5 bg-teal-100 text-teal-700 rounded-xl">
                <FileSearch className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Estudios de Imagenología</h4>
                <p className="text-[11px] text-slate-500">Placas de Rayos X e informes</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/pagos" className="block">
          <Card className="hover:border-teal-500 transition">
            <CardContent className="p-4 flex items-center space-x-3">
              <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Pagos y Facturación</h4>
                <p className="text-[11px] text-slate-500">Liquide sus consultas en línea</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
