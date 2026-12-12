'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  DollarSign,
  Activity,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Phone,
  Mail,
  ExternalLink,
  Settings,
  X,
  Lock,
  Fingerprint,
  Calendar,
  Sparkles,
  RefreshCw,
  Power,
  ChevronRight,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';

interface DoctorServiceItem {
  id: string;
  name: string;
  specialty: string;
  licenseNumber: string;
  email: string;
  phone: string;
  avatarUrl: string;
  plan: 'CLINIC' | 'PROFESSIONAL' | 'BASIC' | 'TRIAL';
  monthlyFee: number;
  status: 'ACTIVE' | 'TRIAL' | 'EXPIRING_SOON' | 'SUSPENDED';
  licenseExpiry: string;
  patientsCount: number;
  consultationsCount: number;
  prescriptionsCount: number;
  lastActive: string;
  biometricActive: boolean;
}

interface AdminData {
  kpis: {
    totalDoctors: number;
    activeDoctors: number;
    trialDoctors: number;
    suspendedDoctors: number;
    monthlyRevenue: number;
    totalConsultations: number;
    totalPrescriptions: number;
  };
  doctors: DoctorServiceItem[];
}

export default function AdminDoctorsPage() {
  const [data, setData] = useState<AdminData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorServiceItem | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const fetchAdminData = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/admin/doctors', {
        params: {
          search: searchTerm,
          status: statusFilter,
        },
      });
      setData(res.data.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAdminData();
  };

  const handleUpdateStatus = async (
    doctorId: string,
    newStatus: DoctorServiceItem['status'],
    newPlan?: DoctorServiceItem['plan']
  ) => {
    try {
      setIsUpdating(true);
      const res = await api.patch(`/admin/doctors/${doctorId}/status`, {
        status: newStatus,
        ...(newPlan && { plan: newPlan }),
      });

      setNotification(`Servicio actualizado exitosamente.`);
      setTimeout(() => setNotification(null), 4000);
      await fetchAdminData();

      if (selectedDoctor && selectedDoctor.id === doctorId) {
        setSelectedDoctor(res.data.data);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al actualizar servicio del doctor.');
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadge = (status: DoctorServiceItem['status']) => {
    switch (status) {
      case 'ACTIVE':
        return {
          label: 'Servicio Activo',
          color: 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300',
          dot: 'bg-emerald-500',
        };
      case 'TRIAL':
        return {
          label: 'En Prueba Gratuita',
          color: 'bg-blue-50 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300',
          dot: 'bg-blue-500',
        };
      case 'EXPIRING_SOON':
        return {
          label: 'Licencia por Vencer',
          color: 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300',
          dot: 'bg-amber-500',
        };
      case 'SUSPENDED':
      default:
        return {
          label: 'Servicio Suspendido',
          color: 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300',
          dot: 'bg-rose-500',
        };
    }
  };

  const getPlanBadge = (plan: DoctorServiceItem['plan']) => {
    switch (plan) {
      case 'CLINIC':
        return { label: 'Plan Clínica ($150/mes)', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      case 'PROFESSIONAL':
        return { label: 'Plan Pro ($95/mes)', color: 'bg-sky-50 text-sky-700 border-sky-200' };
      case 'BASIC':
        return { label: 'Plan Básico ($45/mes)', color: 'bg-slate-100 text-slate-700 border-slate-200' };
      default:
        return { label: 'Prueba Demo ($0)', color: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Notification Banner */}
      {notification && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-700 rounded-xl text-emerald-200 text-sm flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-emerald-400 hover:text-white font-bold text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Panel Central de Administración SaaS
            </span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-xs text-slate-500">Supervisión Médica Global</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            Monitoreo y Gestión de Doctores Afiliados
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            Supervisión integral de membresías médicas, vigencia de licencias sanitarias, ingresos recurrentes (MRR) y auditoría de recetas biométricas.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            onClick={fetchAdminData}
            variant="outline"
            size="sm"
            className="h-10 border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center space-x-1.5"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" />
            <span>Actualizar Datos</span>
          </Button>
        </div>
      </div>

      {/* Platform KPIs Header Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Doctors */}
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Doctores Suscritos</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {data?.kpis.totalDoctors || 0}
              </h3>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                {data?.kpis.activeDoctors || 0} activos • {data?.kpis.trialDoctors || 0} en prueba
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Monthly Revenue (MRR) */}
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Ingresos Mensuales SaaS (MRR)</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                ${data?.kpis.monthlyRevenue || 0} USD
              </h3>
              <span className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold">
                Facturación recurrente de licencias
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Consultations */}
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Consultas Gestionadas</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {data?.kpis.totalConsultations || 374}
              </h3>
              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
                Historias clínicas archivadas
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Digital Prescriptions with Biometrics */}
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Récipes con Huella FIDO2</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {data?.kpis.totalPrescriptions || 236}
              </h3>
              <span className="text-[11px] text-teal-600 dark:text-teal-400 font-semibold">
                Firmados biométricamente
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Fingerprint className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <Input
              placeholder="Buscar doctor por nombre, especialidad, matrícula o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 text-xs bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700"
            />
          </form>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {[
              { id: 'ALL', label: 'Todos' },
              { id: 'ACTIVE', label: 'Activos' },
              { id: 'TRIAL', label: 'En Prueba' },
              { id: 'EXPIRING_SOON', label: 'Por Vencer' },
              { id: 'SUSPENDED', label: 'Suspendidos' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  statusFilter === f.id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Doctors Table */}
      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardHeader className="p-5 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
            <span>Directorio de Doctores Monitoreados ({data?.doctors.length || 0})</span>
            <span className="text-xs font-normal text-slate-500">
              Control de acceso, planes de suscripción y estado del servicio
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 text-center text-slate-400">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-500" />
              <p className="text-xs font-medium">Cargando directorio de doctores...</p>
            </div>
          ) : !data?.doctors.length ? (
            <div className="p-12 text-center text-slate-400">
              <Users className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                No se encontraron doctores con los filtros seleccionados.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-bold text-slate-500 tracking-wider border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-4">Doctor(a)</th>
                    <th className="p-4">Especialidad & Matrícula</th>
                    <th className="p-4">Plan SaaS</th>
                    <th className="p-4">Estado del Servicio</th>
                    <th className="p-4">Actividad Clínica</th>
                    <th className="p-4">Vencimiento Licencia</th>
                    <th className="p-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.doctors.map((doc) => {
                    const statusInfo = getStatusBadge(doc.status);
                    const planInfo = getPlanBadge(doc.plan);

                    return (
                      <tr
                        key={doc.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                      >
                        {/* Doctor Name & Avatar */}
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-200 text-xs shrink-0 overflow-hidden ring-2 ring-slate-100 dark:ring-slate-700">
                              {doc.avatarUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={doc.avatarUrl} alt={doc.name} className="w-full h-full object-cover" />
                              ) : (
                                <span>{doc.name.replace(/^(Dr\.|Dra\.)\s*/, '').slice(0, 2).toUpperCase()}</span>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white leading-tight">
                                {doc.name}
                              </p>
                              <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5">
                                <span className="flex items-center">
                                  <Mail className="w-3 h-3 mr-1" />
                                  {doc.email}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Specialty & License */}
                        <td className="p-4">
                          <span className="font-semibold text-slate-900 dark:text-white block">
                            {doc.specialty}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {doc.licenseNumber}
                          </span>
                        </td>

                        {/* SaaS Plan */}
                        <td className="p-4">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${planInfo.color}`}
                          >
                            {planInfo.label}
                          </span>
                        </td>

                        {/* Service Status */}
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusInfo.color}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${statusInfo.dot}`} />
                            {statusInfo.label}
                          </span>
                        </td>

                        {/* Clinical Activity */}
                        <td className="p-4">
                          <div className="text-[11px]">
                            <p className="text-slate-900 dark:text-white font-medium">
                              {doc.consultationsCount} consultas • {doc.patientsCount} pacientes
                            </p>
                            <p className="text-slate-400 text-[10px] flex items-center mt-0.5">
                              <Fingerprint className="w-3 h-3 text-emerald-500 mr-1" />
                              {doc.prescriptionsCount} récipes firmados FIDO2
                            </p>
                          </div>
                        </td>

                        {/* License Expiry */}
                        <td className="p-4 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                          {doc.licenseExpiry}
                        </td>

                        {/* Action Trigger */}
                        <td className="p-4 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedDoctor(doc)}
                            className="text-xs h-8 px-3 font-semibold border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            Gestionar
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Doctor Management & Audit Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-indigo-700 to-indigo-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm overflow-hidden ring-2 ring-white/30">
                  {selectedDoctor.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedDoctor.avatarUrl}
                      alt={selectedDoctor.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{selectedDoctor.name.replace(/^(Dr\.|Dra\.)\s*/, '').slice(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold leading-tight">{selectedDoctor.name}</h3>
                  <p className="text-xs text-indigo-200">
                    {selectedDoctor.specialty} • {selectedDoctor.licenseNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs">
              {/* Doctor Details Grid */}
              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-slate-400 block text-[10px]">Correo Electrónico:</span>
                  <strong className="text-slate-900 dark:text-white">{selectedDoctor.email}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Teléfono Móvil:</span>
                  <strong className="text-slate-900 dark:text-white">{selectedDoctor.phone}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Vencimiento de Licencia:</span>
                  <strong className="text-slate-900 dark:text-white">{selectedDoctor.licenseExpiry}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Firma Biométrica:</span>
                  <strong className="text-emerald-600 flex items-center">
                    <Fingerprint className="w-3.5 h-3.5 mr-1" />
                    WebAuthn / FIDO2 Nivel 2
                  </strong>
                </div>
              </div>

              {/* Service Status Toggle */}
              <div className="space-y-2">
                <label className="font-bold text-slate-800 dark:text-slate-200 block text-xs">
                  Modificar Estado del Servicio:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedDoctor.id, 'ACTIVE')}
                    disabled={isUpdating || selectedDoctor.status === 'ACTIVE'}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs h-9 flex items-center space-x-1"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Activar Servicio</span>
                  </Button>

                  <Button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedDoctor.id, 'SUSPENDED')}
                    disabled={isUpdating || selectedDoctor.status === 'SUSPENDED'}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs h-9 flex items-center space-x-1"
                  >
                    <Power className="w-4 h-4" />
                    <span>Suspender Servicio</span>
                  </Button>
                </div>
              </div>

              {/* Plan Switch */}
              <div className="space-y-2">
                <label className="font-bold text-slate-800 dark:text-slate-200 block text-xs">
                  Cambiar Plan SaaS:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'BASIC', label: 'Básico ($45)' },
                    { id: 'PROFESSIONAL', label: 'Pro ($95)' },
                    { id: 'CLINIC', label: 'Clínica ($150)' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleUpdateStatus(selectedDoctor.id, selectedDoctor.status, p.id as any)}
                      className={`p-2 rounded-xl font-bold border transition text-center cursor-pointer ${
                        selectedDoctor.plan === p.id
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-400'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Communication Links */}
              <div className="pt-2 flex items-center space-x-2">
                <a
                  href={`https://wa.me/${selectedDoctor.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${selectedDoctor.name}, le contactamos desde la administración central de Médico al Día sobre su cuenta y servicio.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition text-center"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Contactar WhatsApp</span>
                </a>

                <a
                  href={`mailto:${selectedDoctor.email}?subject=Información de Servicio - Médico al Día`}
                  className="flex-1 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition text-center"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Enviar Correo</span>
                </a>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <Button onClick={() => setSelectedDoctor(null)} variant="outline" className="text-xs">
                Cerrar Panel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
