'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  Plus,
  Stethoscope,
  FileText,
  Phone,
  AlertTriangle,
  QrCode,
  CheckCircle2,
  PauseCircle,
  Clock,
  ShieldCheck,
  Building2,
  Filter,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PatientPortalAccessModal } from '@/components/clinical/PatientPortalAccessModal';
import { NewPatientModal } from '@/components/clinical/NewPatientModal';
import { usePatients } from '@/hooks/usePatients';
import { useMedicalCenterStore } from '@/store/medicalCenterStore';
import { calculateAge } from '@/lib/utils';
import { api } from '@/lib/api';

export default function PatientsDirectoryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { activeCenter, setActiveCenter, centers } = useMedicalCenterStore();
  const { data, isLoading, refetch } = usePatients(searchTerm, activeCenter);
  const [selectedPatientForPortal, setSelectedPatientForPortal] = useState<any>(null);
  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const patients = data?.patients || [];

  const handleUpdateTreatmentStatus = async (patientId: string, newStatus: string) => {
    try {
      setUpdatingId(patientId);
      await api.put(`/patients/${patientId}`, { treatmentStatus: newStatus });
      await refetch();
    } catch (err) {
      console.error('Error al actualizar estado de tratamiento:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdatePatientCenter = async (patientId: string, newCenter: string) => {
    try {
      setUpdatingId(patientId);
      await api.put(`/patients/${patientId}`, { medicalCenter: newCenter });
      await refetch();
    } catch (err) {
      console.error('Error al actualizar centro del paciente:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'COMPLETED':
        return { label: 'Terminado', color: 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300' };
      case 'SUSPENDED':
        return { label: 'Suspendido', color: 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300' };
      case 'CHECKUP':
        return { label: 'Para Chequeo', color: 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300' };
      case 'CONTROL':
        return { label: 'Control Periódico', color: 'bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950 dark:text-sky-300' };
      case 'ACTIVE':
      default:
        return { label: 'En Tratamiento', color: 'bg-purple-50 text-purple-800 border-purple-300 dark:bg-purple-950 dark:text-purple-300' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center">
              <Building2 className="w-3.5 h-3.5 mr-1" /> Gestión de Pacientes por Centro o Consultorio
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
            Directorio de Pacientes y Fichas Médicas
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Registro clasificado por sede hospitalaria y consultorio privado para expedientes organizados.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            onClick={() => setIsNewPatientModalOpen(true)}
            variant="medical"
            className="text-xs shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Registrar Nuevo Paciente
          </Button>
        </div>
      </div>

      {/* Hospital / Clinic Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
          <Filter className="w-3.5 h-3.5" />
          <span>Sede:</span>
        </div>

        <button
          onClick={() => setActiveCenter('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeCenter === 'ALL'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <span>🏥 Todos los Centros</span>
        </button>

        {centers.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCenter(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeCenter === c
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>{c.startsWith('Consultorio') ? '🩺' : '🏥'}</span>
            <span>{c}</span>
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <Input
              placeholder="Buscar por nombre, apellido, Documento de Identidad, centro hospitalario o consultorio..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 text-xs bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            />
          </div>
        </CardContent>
      </Card>

      {/* Patients Table */}
      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-400">Cargando fichas médicas...</div>
          ) : patients.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400 space-y-2">
              <Building2 className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
              <p className="font-semibold text-slate-600 dark:text-slate-300">
                No hay pacientes registrados en este centro hospitalario o consultorio.
              </p>
              <button
                onClick={() => setIsNewPatientModalOpen(true)}
                className="text-sky-600 hover:underline font-bold text-xs"
              >
                + Registrar el primer paciente para esta sede
              </button>
            </div>
          ) : (
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-semibold text-[11px]">
                <tr>
                  <th className="p-4">Paciente</th>
                  <th className="p-4">Centro / Consultorio</th>
                  <th className="p-4">Doc. Identidad</th>
                  <th className="p-4">Edad / Sexo</th>
                  <th className="p-4">Estado de Tratamiento</th>
                  <th className="p-4">Grupo Sang.</th>
                  <th className="p-4">Alertas Clínicas</th>
                  <th className="p-4">Consultas</th>
                  <th className="p-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {patients.map((p: any) => {
                  const badge = getStatusBadge(p.treatmentStatus);
                  const isHospital = (p.medicalCenter || '').includes('Hospital') || (p.medicalCenter || '').includes('Clínica');

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      {/* Paciente */}
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs">
                            {p.user?.firstName?.[0]}
                            {p.user?.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-sm">
                              {p.user?.firstName} {p.user?.lastName}
                            </p>
                            {p.phone ? (
                              <a
                                href={`https://wa.me/${p.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${p.user?.firstName || 'paciente'}, le escribimos desde su centro médico Médico al Día.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-emerald-600 hover:text-emerald-700 font-semibold flex items-center mt-0.5 hover:underline group"
                                title="Chatear por WhatsApp"
                              >
                                <Phone className="w-3 h-3 mr-1 text-emerald-600 group-hover:scale-110 transition-transform" />
                                <span>{p.phone}</span>
                                <span className="ml-1.5 text-[9px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-1 py-0.2 rounded font-bold">
                                  WhatsApp
                                </span>
                              </a>
                            ) : (
                              <p className="text-[11px] text-slate-400 flex items-center mt-0.5">
                                <Phone className="w-3 h-3 mr-1" /> Sin teléfono
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Centro Hospitalario o Consultorio */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <select
                            value={p.medicalCenter || centers[0]}
                            disabled={updatingId === p.id}
                            onChange={(e) => handleUpdatePatientCenter(p.id, e.target.value)}
                            className="text-[11px] font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-0.5 max-w-[190px] truncate cursor-pointer hover:border-sky-500 transition"
                            title="Cambiar Centro o Consultorio del Paciente"
                          >
                            {centers.map((c) => (
                              <option key={c} value={c}>
                                {c.startsWith('Consultorio') ? '🩺' : '🏥'} {c}
                              </option>
                            ))}
                          </select>
                          {p.consultorioRoom && (
                            <span className="block text-[10px] text-slate-400 font-medium">
                              📍 {p.consultorioRoom}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {p.identificationNumber}
                      </td>

                      <td className="p-4">
                        <span className="text-slate-900 dark:text-white">{calculateAge(p.dateOfBirth)} años</span>
                        <span className="text-slate-400 block text-[11px]">{p.gender}</span>
                      </td>

                      {/* Estado de Tratamiento */}
                      <td className="p-4">
                        <select
                          value={p.treatmentStatus || 'ACTIVE'}
                          disabled={updatingId === p.id}
                          onChange={(e) => handleUpdateTreatmentStatus(p.id, e.target.value)}
                          className={`text-xs font-semibold px-2 py-1 rounded-lg border cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-sky-500 transition ${badge.color}`}
                          title="Cambiar estado de tratamiento del paciente"
                        >
                          <option value="ACTIVE">💊 En Tratamiento Activo</option>
                          <option value="COMPLETED">✅ Tratamiento Terminado</option>
                          <option value="SUSPENDED">⏸️ Tratamiento Suspendido</option>
                          <option value="CHECKUP">🩺 Requiere Chequeo</option>
                          <option value="CONTROL">📋 En Control Periódico</option>
                        </select>
                      </td>

                      <td className="p-4">
                        <Badge variant="outline" className="font-mono text-[11px] font-bold text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-950 dark:border-rose-800 dark:text-rose-300">
                          {p.bloodType || 'N/A'}
                        </Badge>
                      </td>

                      <td className="p-4">
                        {p.allergies && p.allergies !== 'Ninguna conocida (NKDA)' ? (
                          <span className="inline-flex items-center text-[11px] text-rose-700 font-medium bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                            <AlertTriangle className="w-3 h-3 mr-1 text-rose-500" /> {p.allergies}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Sin alergias</span>
                        )}
                      </td>

                      <td className="p-4">
                        <Badge variant="secondary" className="text-[10px]">
                          {p._count?.medicalRecords || 0}
                        </Badge>
                      </td>

                      <td className="p-4 text-right space-x-2">
                        {/* Botón QR y Enlace de WhatsApp para Portal de Paciente */}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedPatientForPortal(p)}
                          className="h-7 text-xs border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/40 hover:bg-emerald-100"
                          title="Enviar código QR o enlace por WhatsApp para entrar a su portal"
                        >
                          <QrCode className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          <span>Portal (QR/WA)</span>
                        </Button>

                        <Link href={`/consultas/${p.id}`}>
                          <Button size="sm" variant="medical" className="h-7 text-xs">
                            <Stethoscope className="w-3.5 h-3.5 mr-1" /> Historia
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Modal de Registro de Paciente por Centro / Consultorio */}
      <NewPatientModal
        isOpen={isNewPatientModalOpen}
        onClose={() => setIsNewPatientModalOpen(false)}
        onPatientCreated={() => refetch()}
      />

      {/* Modal de Acceso por QR y Enlace de WhatsApp al Portal del Paciente */}
      <PatientPortalAccessModal
        isOpen={!!selectedPatientForPortal}
        onClose={() => setSelectedPatientForPortal(null)}
        patient={selectedPatientForPortal}
      />
    </div>
  );
}
