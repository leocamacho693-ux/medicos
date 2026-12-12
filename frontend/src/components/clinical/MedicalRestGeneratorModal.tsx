'use client';

import React, { useState } from 'react';
import { Calendar, Printer, CheckCircle, AlertCircle, FileText, FileDown } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';

interface MedicalRestModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
  medicalRecordId?: string;
  onSuccess?: () => void;
}

export function MedicalRestGeneratorModal({
  isOpen,
  onClose,
  patientId,
  patientName,
  medicalRecordId,
  onSuccess,
}: MedicalRestModalProps) {
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [daysCount, setDaysCount] = useState<number>(3);
  const [diagnosis, setDiagnosis] = useState<string>('');
  const [diagnosisCodeICD, setDiagnosisCodeICD] = useState<string>('');
  const [medicalReason, setMedicalReason] = useState<string>('');
  const [workRestrictions, setWorkRestrictions] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [createdRestId, setCreatedRestId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const calculateEndDate = () => {
    const start = new Date(startDate);
    const end = new Date(start.getTime() + (daysCount - 1) * 24 * 60 * 60 * 1000);
    return end.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleSaveAndGenerate = async (action: 'PDF' | 'PRINT') => {
    if (!diagnosis || !medicalReason) {
      setErrorMessage('Por favor ingrese el diagnóstico y la causa médica del reposo.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      const res = await api.post('/documents/rests', {
        patientId,
        medicalRecordId,
        startDate: new Date(startDate).toISOString(),
        daysCount,
        diagnosis,
        diagnosisCodeICD,
        medicalReason,
        workRestrictions,
      });

      const restId = res.data.data.id;
      setCreatedRestId(restId);
      if (onSuccess) onSuccess();

      if (action === 'PDF') {
        await handleDownloadPdf(restId);
      } else {
        await handlePrintPdf(restId);
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Error al emitir el certificado de reposo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPdf = async (restId?: string) => {
    const id = restId || createdRestId;
    if (!id) return;
    try {
      const response = await api.get(`/documents/rests/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificado-Reposo-${patientName.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error al descargar el archivo PDF.');
    }
  };

  const handlePrintPdf = async (restId?: string) => {
    const id = restId || createdRestId;
    if (!id) return;
    try {
      const response = await api.get(`/documents/rests/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = url;
      document.body.appendChild(iframe);
      iframe.onload = () => {
        iframe.contentWindow?.print();
      };
    } catch (err) {
      window.print();
    }
  };

  const resetForm = () => {
    setCreatedRestId(null);
    setErrorMessage(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetForm}
      title="Certificado de Reposo / Licencia Médica"
      description={`Paciente: ${patientName} • Justificación laboral y académica con validez legal`}
    >
      {createdRestId ? (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h4 className="text-xl font-bold text-slate-900">¡Reposo Certificado y Firmado!</h4>
          <p className="text-sm text-slate-600 max-w-md">
            El certificado de reposo ha sido sellado digitalmente y puede ser verificado por empleadores o aseguradoras.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Button
              onClick={() => handleDownloadPdf()}
              variant="outline"
              className="border-sky-600 text-sky-700 hover:bg-sky-50 flex items-center space-x-2"
            >
              <FileDown className="w-4 h-4 text-sky-600" />
              <span>Generar Archivo PDF</span>
            </Button>
            <Button
              onClick={() => handlePrintPdf()}
              variant="medical"
              className="flex items-center space-x-2"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Certificado</span>
            </Button>
            <Button onClick={resetForm} variant="outline">
              Cerrar
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Fecha de Inicio de Reposo</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Días Consecutivos de Reposo</label>
              <Input
                type="number"
                min="1"
                max="60"
                value={daysCount}
                onChange={(e) => setDaysCount(Number(e.target.value))}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="p-2.5 bg-blue-50/70 border border-blue-200 rounded-md text-xs text-blue-900 flex items-center justify-between">
            <span className="font-semibold">Período Calculado:</span>
            <span>
              {daysCount} días continuos (Finaliza el <strong>{calculateEndDate()}</strong>)
            </span>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Diagnóstico Principal (CIE-10)</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              <Input
                placeholder="Código (Ej. J06.9)"
                value={diagnosisCodeICD}
                onChange={(e) => setDiagnosisCodeICD(e.target.value)}
                className="h-8 text-xs font-mono"
              />
              <div className="col-span-2">
                <Input
                  placeholder="Descripción diagnóstica (Ej. Infección respiratoria aguda)"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Causa Médica del Reposo</label>
            <textarea
              rows={2}
              value={medicalReason}
              onChange={(e) => setMedicalReason(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-sky-500"
              placeholder="Describa brevemente la limitación física o funcional que amerita el reposo..."
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Restricciones Laborales / Actividad Física</label>
            <Input
              placeholder="Ej. Evitar bipedestación prolongada y levantamiento de peso mayor a 5kg."
              value={workRestrictions}
              onChange={(e) => setWorkRestrictions(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          {/* Action buttons: Generar Archivo en PDF al lado de Imprimir */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSaveAndGenerate('PDF')}
              disabled={isSubmitting}
              className="border-sky-600 text-sky-700 hover:bg-sky-50 flex items-center space-x-1.5"
            >
              <FileDown className="w-4 h-4 text-sky-600" />
              <span>Generar Archivo en PDF</span>
            </Button>
            <Button
              type="button"
              variant="medical"
              onClick={() => handleSaveAndGenerate('PRINT')}
              disabled={isSubmitting}
              className="flex items-center space-x-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>{isSubmitting ? 'Procesando...' : 'Firmar y Emitir / Imprimir'}</span>
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
