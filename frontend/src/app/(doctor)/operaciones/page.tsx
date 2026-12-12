'use client';

import React, { useState, useEffect } from 'react';
import {
  Scissors,
  Calendar,
  Clock,
  User,
  Plus,
  Printer,
  CheckCircle2,
  AlertCircle,
  Building,
  FileText,
  Search,
  Filter,
  FileDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { BiometricSignatureModal } from '@/components/clinical/BiometricSignatureModal';

interface Surgery {
  id: string;
  patientId: string;
  patientName: string;
  identificationNumber: string;
  doctorId: string;
  doctorName: string;
  procedureName: string;
  operatingRoom: string;
  dateTime: string;
  durationEstimatedMinutes: number;
  anesthesiaType: string;
  status: string;
  preOpInstructions: string;
  surgicalNotes?: string;
}

export default function OperacionesPage() {
  const [surgeries, setSurgeries] = useState<Surgery[]>([
    {
      id: 'surg-1',
      patientId: 'pat-1',
      patientName: 'Carlos Gómez Herrera',
      identificationNumber: '34.890.120',
      doctorId: 'doc-2',
      doctorName: 'Dr. Alejandro Vargas Mendoza',
      procedureName: 'Artroscopia Terapéutica de Rodilla Derecha',
      operatingRoom: 'Quirófano 2 - Cirugía Traumatológica',
      dateTime: new Date(Date.now() + 86400000 * 2).toISOString(),
      durationEstimatedMinutes: 90,
      anesthesiaType: 'Raquídea + Sedación',
      status: 'PROGRAMADA',
      preOpInstructions: 'Ayuno absoluto de 8 horas. Presentar coagulograma y riesgo quirúrgico cardiológico.',
      surgicalNotes: 'Reconstrucción meniscal interna por microincisión.',
    },
    {
      id: 'surg-2',
      patientId: 'pat-2',
      patientName: 'Sofía Rodríguez Paz',
      identificationNumber: '40.231.554',
      doctorId: 'doc-1',
      doctorName: 'Dra. Elena Martínez Sola',
      procedureName: 'Cateterismo Cardíaco Diagnóstico',
      operatingRoom: 'Sala de Hemodinamia Central',
      dateTime: new Date(Date.now() + 86400000 * 4).toISOString(),
      durationEstimatedMinutes: 60,
      anesthesiaType: 'Local con Sedación Asistida',
      status: 'PROGRAMADA',
      preOpInstructions: 'Suspender antiagregantes 48hs previas. Canalización vía periférica izquierda.',
      surgicalNotes: 'Coronariografía con abordaje radial derecho.',
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('TODOS');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSurgeryToPrint, setSelectedSurgeryToPrint] = useState<Surgery | null>(null);

  // Form State
  const [newSurgery, setNewSurgery] = useState({
    patientName: 'Carlos Gómez Herrera',
    identificationNumber: '34.890.120',
    procedureName: '',
    operatingRoom: 'Quirófano 1 - Cirugía General',
    dateTime: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16),
    durationEstimatedMinutes: 60,
    anesthesiaType: 'General Inhalatoria',
    preOpInstructions: 'Ayuno mínimo de 8 horas. Presentar analítica completa preoperatoria.',
    surgicalNotes: '',
  });

  useEffect(() => {
    fetchSurgeries();
  }, []);

  const fetchSurgeries = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/surgeries');
      if (res.data?.data) {
        setSurgeries(res.data.data);
      }
    } catch {
      // fallback in state
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSurgery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/surgeries', newSurgery);
      if (res.data?.data) {
        setSurgeries([res.data.data, ...surgeries]);
      } else {
        const fakeSurgery: Surgery = {
          id: `surg-${Date.now()}`,
          patientId: 'pat-1',
          doctorName: 'Dra. Elena Martínez Sola',
          doctorId: 'doc-1',
          status: 'PROGRAMADA',
          ...newSurgery,
        };
        setSurgeries([fakeSurgery, ...surgeries]);
      }
      setIsModalOpen(false);
      setNewSurgery({
        patientName: 'Carlos Gómez Herrera',
        identificationNumber: '34.890.120',
        procedureName: '',
        operatingRoom: 'Quirófano 1 - Cirugía General',
        dateTime: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16),
        durationEstimatedMinutes: 60,
        anesthesiaType: 'General Inhalatoria',
        preOpInstructions: 'Ayuno mínimo de 8 horas. Presentar analítica completa preoperatoria.',
        surgicalNotes: '',
      });
    } catch {
      setIsModalOpen(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    setSurgeries((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );
    try {
      await api.patch(`/surgeries/${id}/status`, { status: newStatus });
    } catch {}
  };

  const [isBiometricOpen, setIsBiometricOpen] = useState(false);
  const [pendingSurgery, setPendingSurgery] = useState<Surgery | null>(null);

  const handleRequestSurgeryPdf = (surgery: Surgery) => {
    setPendingSurgery(surgery);
    setIsBiometricOpen(true);
  };

  const handleBiometricSuccess = () => {
    if (pendingSurgery) {
      downloadSurgeryPdf(pendingSurgery);
      setPendingSurgery(null);
    }
  };

  const printProtocol = (surgery: Surgery) => {
    setSelectedSurgeryToPrint(surgery);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const downloadSurgeryPdf = (surgery: Surgery) => {
    setSelectedSurgeryToPrint(surgery);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const filteredSurgeries = surgeries.filter((s) => {
    const matchSearch =
      s.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.procedureName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.operatingRoom.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'TODOS' || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Printable Protocol (Hidden on screen, visible during window.print()) */}
      {selectedSurgeryToPrint && (
        <div className="hidden print:block fixed inset-0 bg-white text-black p-8 font-serif z-[9999]">
          <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold uppercase tracking-wide">
                Médico al Día • Centro Quirúrgico
              </h1>
              <p className="text-sm">Protocolo Oficial de Programación de Quirófano y Cirugía</p>
            </div>
            <div className="text-right text-xs">
              <p>Código: {selectedSurgeryToPrint.id}</p>
              <p>Fecha Impresión: {new Date().toLocaleDateString('es-ES')}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm border p-4 rounded">
            <div>
              <p><strong>Paciente:</strong> {selectedSurgeryToPrint.patientName}</p>
              <p><strong>Documento de Identidad:</strong> {selectedSurgeryToPrint.identificationNumber}</p>
              <p><strong>Cirujano Principal:</strong> {selectedSurgeryToPrint.doctorName}</p>
            </div>
            <div>
              <p><strong>Quirófano:</strong> {selectedSurgeryToPrint.operatingRoom}</p>
              <p><strong>Fecha y Hora:</strong> {new Date(selectedSurgeryToPrint.dateTime).toLocaleString('es-ES')}</p>
              <p><strong>Duración Estimada:</strong> {selectedSurgeryToPrint.durationEstimatedMinutes} minutos</p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-bold text-base mb-1 border-b pb-1">Procedimiento Quirúrgico</h3>
            <p className="text-sm font-semibold">{selectedSurgeryToPrint.procedureName}</p>
            <p className="text-xs text-gray-700 mt-1">Tipo de Anestesia Programada: {selectedSurgeryToPrint.anesthesiaType}</p>
          </div>

          <div className="mb-6">
            <h3 className="font-bold text-base mb-1 border-b pb-1">Instrucciones y Cuidados Pre-Quirúrgicos</h3>
            <p className="text-sm">{selectedSurgeryToPrint.preOpInstructions}</p>
          </div>

          {selectedSurgeryToPrint.surgicalNotes && (
            <div className="mb-6">
              <h3 className="font-bold text-base mb-1 border-b pb-1">Observaciones Quirúrgicas Especiales</h3>
              <p className="text-sm">{selectedSurgeryToPrint.surgicalNotes}</p>
            </div>
          )}

          <div className="mt-16 pt-8 border-t flex justify-between text-center text-xs">
            <div className="w-56 border-t border-black pt-2">
              <p className="font-bold">{selectedSurgeryToPrint.doctorName}</p>
              <p>Firma y Sello Cirujano</p>
            </div>
            <div className="w-56 border-t border-black pt-2">
              <p className="font-bold">Jefatura de Quirófano</p>
              <p>Aprobación y Asignación de Sala</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center space-x-2.5">
            <div className="p-2.5 bg-sky-100 dark:bg-sky-600/20 text-sky-600 dark:text-sky-400 rounded-xl shadow-xs shrink-0">
              <Scissors className="w-6 h-6" />
            </div>
            <span>Programación de Operaciones & Quirófano</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1.5 font-medium max-w-2xl">
            Gestión centralizada de salas quirúrgicas, anestesia, tiempos y protocolos preoperatorios
          </p>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          className="bg-sky-600 hover:bg-sky-500 text-white font-medium shadow-md shadow-sky-600/20 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Agendar Nueva Operación</span>
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Cirugías Programadas</p>
              <p className="text-2xl font-bold text-white mt-1">
                {surgeries.filter((s) => s.status === 'PROGRAMADA').length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-sky-600/20 text-sky-400 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">En Quirófano / Curso</p>
              <p className="text-2xl font-bold text-amber-400 mt-1">
                {surgeries.filter((s) => s.status === 'EN_QUIRÓFANO').length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Realizadas con Éxito</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">
                {surgeries.filter((s) => s.status === 'REALIZADA').length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Buscar por paciente, procedimiento o sala..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-slate-950 border-slate-700 text-white placeholder:text-slate-500 text-xs"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 rounded-md bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
          >
            <option value="TODOS">Todos los Estados</option>
            <option value="PROGRAMADA">Programada</option>
            <option value="EN_QUIRÓFANO">En Quirófano</option>
            <option value="REALIZADA">Realizada</option>
          </select>
        </div>
      </div>

      {/* Surgeries Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-xs text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Paciente & Doc. Identidad</th>
                <th className="px-5 py-3.5">Procedimiento Quirúrgico</th>
                <th className="px-5 py-3.5">Quirófano / Sala</th>
                <th className="px-5 py-3.5">Fecha & Duración</th>
                <th className="px-5 py-3.5">Anestesia</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredSurgeries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500 text-sm">
                    No se encontraron procedimientos quirúrgicos registrados.
                  </td>
                </tr>
              ) : (
                filteredSurgeries.map((surgery) => (
                  <tr key={surgery.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white">{surgery.patientName}</div>
                      <div className="text-xs text-slate-400">Doc. Identidad: {surgery.identificationNumber}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-sky-400">{surgery.procedureName}</div>
                      <div className="text-xs text-slate-500">Cirujano: {surgery.doctorName}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center space-x-1.5 text-xs text-slate-300">
                        <Building className="w-3.5 h-3.5 text-slate-500" />
                        <span>{surgery.operatingRoom}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="text-white font-medium">
                        {new Date(surgery.dateTime).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        -{' '}
                        {new Date(surgery.dateTime).toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                      <div className="text-slate-500 mt-0.5">{surgery.durationEstimatedMinutes} min aprox.</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300">
                      {surgery.anesthesiaType}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="outline"
                        className={
                          surgery.status === 'PROGRAMADA'
                            ? 'bg-sky-950/60 text-sky-400 border-sky-800'
                            : surgery.status === 'EN_QUIRÓFANO'
                            ? 'bg-amber-950/60 text-amber-400 border-amber-800 animate-pulse'
                            : 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                        }
                      >
                        {surgery.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {surgery.status === 'PROGRAMADA' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateStatus(surgery.id, 'EN_QUIRÓFANO')}
                            className="h-8 text-xs border-amber-700/60 text-amber-400 hover:bg-amber-950/40"
                          >
                            Entrar a Sala
                          </Button>
                        )}
                        {surgery.status === 'EN_QUIRÓFANO' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateStatus(surgery.id, 'REALIZADA')}
                            className="h-8 text-xs border-emerald-700/60 text-emerald-400 hover:bg-emerald-950/40"
                          >
                            Finalizar
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRequestSurgeryPdf(surgery)}
                          className="h-8 text-xs border-sky-600/60 text-sky-400 hover:bg-sky-950/40 flex items-center space-x-1"
                        >
                          <FileDown className="w-3.5 h-3.5 text-sky-400" />
                          <span>Generar Archivo en PDF</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => printProtocol(surgery)}
                          className="h-8 text-xs text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-1"
                        >
                          <Printer className="w-3.5 h-3.5 text-sky-400" />
                          <span>Imprimir Protocolo</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Agendar Nueva Operación */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <Scissors className="w-5 h-5 text-sky-400" />
                <span>Programar Cirugía en Quirófano</span>
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateSurgery} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Nombre del Paciente</label>
                <Input
                  required
                  value={newSurgery.patientName}
                  onChange={(e) => setNewSurgery({ ...newSurgery, patientName: e.target.value })}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Documento de Identidad</label>
                <Input
                  required
                  value={newSurgery.identificationNumber}
                  onChange={(e) => setNewSurgery({ ...newSurgery, identificationNumber: e.target.value })}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Procedimiento o Intervención Quirúrgica</label>
                <Input
                  required
                  placeholder="Ej. Colecistectomía Laparoscópica"
                  value={newSurgery.procedureName}
                  onChange={(e) => setNewSurgery({ ...newSurgery, procedureName: e.target.value })}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Quirófano Asignado</label>
                  <select
                    value={newSurgery.operatingRoom}
                    onChange={(e) => setNewSurgery({ ...newSurgery, operatingRoom: e.target.value })}
                    className="w-full h-9 px-2 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                  >
                    <option value="Quirófano 1 - Cirugía General">Quirófano 1 - Cirugía General</option>
                    <option value="Quirófano 2 - Cirugía Traumatológica">Quirófano 2 - Traumatología</option>
                    <option value="Quirófano 3 - Ambulatorio">Quirófano 3 - Ambulatorio</option>
                    <option value="Sala de Hemodinamia Central">Sala de Hemodinamia</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Tipo de Anestesia</label>
                  <select
                    value={newSurgery.anesthesiaType}
                    onChange={(e) => setNewSurgery({ ...newSurgery, anesthesiaType: e.target.value })}
                    className="w-full h-9 px-2 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                  >
                    <option value="General Inhalatoria">General Inhalatoria</option>
                    <option value="Raquídea + Sedación">Raquídea + Sedación</option>
                    <option value="Local con Sedación Asistida">Local con Sedación</option>
                    <option value="Bloqueo Periférico">Bloqueo Periférico</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Fecha y Hora</label>
                  <Input
                    type="datetime-local"
                    required
                    value={newSurgery.dateTime}
                    onChange={(e) => setNewSurgery({ ...newSurgery, dateTime: e.target.value })}
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Duración Aprox (minutos)</label>
                  <Input
                    type="number"
                    min="15"
                    step="15"
                    required
                    value={newSurgery.durationEstimatedMinutes}
                    onChange={(e) =>
                      setNewSurgery({ ...newSurgery, durationEstimatedMinutes: parseInt(e.target.value, 10) })
                    }
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Instrucciones Preoperatorias</label>
                <textarea
                  rows={2}
                  value={newSurgery.preOpInstructions}
                  onChange={(e) => setNewSurgery({ ...newSurgery, preOpInstructions: e.target.value })}
                  className="w-full p-2 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="border-slate-700 text-slate-300 text-xs"
                >
                  Cancelar
                </Button>
                <Button type="submit" className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold">
                  Confirmar y Reservar Quirófano
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Firma Biométrica (Huella y Patrón del Teléfono) */}
      <BiometricSignatureModal
        isOpen={isBiometricOpen}
        onClose={() => setIsBiometricOpen(false)}
        onAuthenticated={handleBiometricSuccess}
        documentType={`Protocolo Quirúrgico: ${pendingSurgery?.procedureName || 'Cirugía'}`}
        patientName={pendingSurgery?.patientName}
        doctorName={pendingSurgery?.doctorName || 'Dr. Jesús Ovalles'}
      />
    </div>
  );
}
