'use client';

import React, { useState } from 'react';
import { FileText, Printer, CheckCircle, AlertCircle, FileDown } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';

interface MedicalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
  medicalRecordId?: string;
  onSuccess?: () => void;
}

export function MedicalReportGeneratorModal({
  isOpen,
  onClose,
  patientId,
  patientName,
  medicalRecordId,
  onSuccess,
}: MedicalReportModalProps) {
  const [title, setTitle] = useState<string>('Informe Clínico y Evolución Médica');
  const [clinicalSummary, setClinicalSummary] = useState<string>('');
  const [diagnosticDetails, setDiagnosticDetails] = useState<string>('');
  const [proceduresDone, setProceduresDone] = useState<string>('');
  const [prognosis, setPrognosis] = useState<string>('Favorable bajo tratamiento indicado');
  const [recommendations, setRecommendations] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [createdReportId, setCreatedReportId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSaveAndGenerate = async (action: 'PDF' | 'PRINT') => {
    if (!title || !clinicalSummary || !diagnosticDetails || !recommendations) {
      setErrorMessage('Por favor complete el título, resumen clínico, diagnósticos y recomendaciones.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      const res = await api.post('/documents/reports', {
        patientId,
        medicalRecordId,
        title,
        clinicalSummary,
        diagnosticDetails,
        proceduresDone,
        prognosis,
        recommendations,
      });

      const reportId = res.data.data.id;
      setCreatedReportId(reportId);
      if (onSuccess) onSuccess();

      if (action === 'PDF') {
        await handleDownloadPdf(reportId);
      } else {
        await handlePrintPdf(reportId);
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Error al emitir el informe médico.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPdf = async (reportId?: string) => {
    const id = reportId || createdReportId;
    if (!id) return;
    try {
      const response = await api.get(`/documents/reports/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Informe-Medico-${patientName.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error al descargar el archivo PDF.');
    }
  };

  const handlePrintPdf = async (reportId?: string) => {
    const id = reportId || createdReportId;
    if (!id) return;
    try {
      const response = await api.get(`/documents/reports/${id}/pdf`, { responseType: 'blob' });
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
    setCreatedReportId(null);
    setErrorMessage(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetForm}
      title="Informe y Parte Médico Oficial"
      description={`Paciente: ${patientName} • Epicrisis, parte de interconsulta o informe pericial`}
      className="max-w-3xl"
    >
      {createdReportId ? (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h4 className="text-xl font-bold text-slate-900">¡Informe Médico Registrado y Sellado!</h4>
          <p className="text-sm text-slate-600 max-w-md">
            El parte clínico ha sido compilado con membrete institucional y firma digital.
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
              <span>Imprimir Informe</span>
            </Button>
            <Button onClick={resetForm} variant="outline">
              Cerrar
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700">Título del Informe / Carátula</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 text-xs"
              placeholder="Ej. Informe de Evaluación Cardiovascular Preoperatoria"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">1. Resumen Clínico y Antecedentes</label>
            <textarea
              rows={2}
              value={clinicalSummary}
              onChange={(e) => setClinicalSummary(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-sky-500"
              placeholder="Motivo de derivación, cuadro actual y evolución de la patología..."
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">2. Hallazgos y Detalle Diagnóstico</label>
            <textarea
              rows={2}
              value={diagnosticDetails}
              onChange={(e) => setDiagnosticDetails(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-sky-500"
              placeholder="Signos positivos de examen físico, resultados de laboratorio y diagnóstico nosológico..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">3. Procedimientos Realizados</label>
              <Input
                placeholder="Ej. Ecocardiograma Doppler Color"
                value={proceduresDone}
                onChange={(e) => setProceduresDone(e.target.value)}
                className="h-8 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">4. Pronóstico Estimado</label>
              <Input
                placeholder="Ej. Favorable con tratamiento ambulatorio"
                value={prognosis}
                onChange={(e) => setPrognosis(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">5. Recomendaciones y Pautas Médicas</label>
            <textarea
              rows={2}
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-sky-500"
              placeholder="Indicaciones terapéuticas, necesidad de controles posteriores o derivación..."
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
