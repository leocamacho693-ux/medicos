'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Printer, CheckCircle, AlertCircle, FileText, Download, FileDown, Fingerprint, ShieldCheck } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BiometricSignatureModal } from '@/components/clinical/BiometricSignatureModal';
import { api } from '@/lib/api';
import { PrescriptionItem } from '@/types';

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
  medicalRecordId?: string;
  onSuccess?: () => void;
}

export function PrescriptionGeneratorModal({
  isOpen,
  onClose,
  patientId,
  patientName,
  medicalRecordId,
  onSuccess,
}: PrescriptionModalProps) {
  const [items, setItems] = useState<PrescriptionItem[]>([
    {
      medicationName: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
    },
  ]);
  const [validityDays, setValidityDays] = useState<number>(30);
  const [generalNotes, setGeneralNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [createdPrescriptionId, setCreatedPrescriptionId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Biometric Authenticator State
  const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<'PDF' | 'PRINT'>('PDF');
  const [isBiometricVerified, setIsBiometricVerified] = useState(false);

  const addItem = () => {
    setItems([
      ...items,
      { medicationName: '', dosage: '', frequency: '', duration: '', instructions: '' },
    ]);
  };

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof PrescriptionItem, value: string) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  // Step 1: Request Biometric Authentication (Fingerprint)
  const handleRequestAuthentication = (action: 'PDF' | 'PRINT') => {
    // Validation
    const invalid = items.some((i) => !i.medicationName || !i.dosage || !i.frequency);
    if (invalid) {
      setErrorMessage('Por favor complete el nombre, dosis y frecuencia de cada fármaco.');
      return;
    }

    setErrorMessage(null);
    setPendingAction(action);
    setIsBiometricModalOpen(true);
  };

  // Step 2: Once Biometrics (Fingerprint) is Verified, Execute Save & Generate
  const handleBiometricSuccess = () => {
    setIsBiometricVerified(true);
    executeSaveAndGenerate(pendingAction);
  };

  const executeSaveAndGenerate = async (action: 'PDF' | 'PRINT') => {
    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      const res = await api.post('/documents/prescriptions', {
        patientId,
        medicalRecordId,
        validityDays,
        generalNotes: generalNotes
          ? `${generalNotes} [Firma Biométrica: Huella Dactilar Verificada FIDO2]`
          : '[Firma Biométrica: Huella Dactilar Verificada FIDO2]',
        items,
      });

      const prescription = res.data.data;
      setCreatedPrescriptionId(prescription.id);
      if (onSuccess) onSuccess();

      if (action === 'PDF') {
        await handleDownloadPdf(prescription.id);
      } else {
        await handlePrintPdf(prescription.id);
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Error al emitir el récipe.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPdf = async (prescriptionId?: string) => {
    const id = prescriptionId || createdPrescriptionId;
    if (!id) return;
    try {
      const response = await api.get(`/documents/prescriptions/${id}/pdf`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Recipe-Medico-${patientName.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error al descargar el archivo PDF.');
    }
  };

  const handlePrintPdf = async (prescriptionId?: string) => {
    const id = prescriptionId || createdPrescriptionId;
    if (!id) return;
    try {
      const response = await api.get(`/documents/prescriptions/${id}/pdf`, {
        responseType: 'blob',
      });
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
    setItems([{ medicationName: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
    setCreatedPrescriptionId(null);
    setErrorMessage(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetForm}
      title="Emisión de Récipe Médico Oficial"
      description={`Paciente: ${patientName} • Validación con Sello y Firma Digital`}
      className="max-w-3xl"
    >
      {createdPrescriptionId ? (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h4 className="text-xl font-bold text-slate-900">¡Récipe Emitido Exitosamente!</h4>
          
          <div className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-emerald-700 text-xs font-semibold">
            <Fingerprint className="w-4 h-4 text-emerald-600" />
            <span>Firma Biométrica Verificada con Huella Dactilar FIDO2</span>
          </div>

          <p className="text-sm text-slate-600 max-w-md">
            El documento médico ha sido registrado y cuenta con código criptográfico y sello biométrico de autenticidad para farmacias.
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
              <span>Imprimir Récipe</span>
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

          {/* List of Medications */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                <FileText className="w-3.5 h-3.5 mr-1 text-sky-600" /> Fármacos Prescritos (Rp.)
              </label>
              <Button type="button" size="sm" variant="outline" onClick={addItem} className="h-7 text-xs">
                <Plus className="w-3.5 h-3.5 mr-1" /> Agregar Medicamento
              </Button>
            </div>

            {items.map((item, index) => (
              <div
                key={index}
                className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 relative group"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-5">
                    <label className="text-[11px] font-semibold text-slate-600">Medicamento (Principio Activo / Marca)</label>
                    <Input
                      placeholder="Ej. Amoxicilina + Ácido Clavulánico"
                      value={item.medicationName}
                      onChange={(e) => updateItem(index, 'medicationName', e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[11px] font-semibold text-slate-600">Dosis / Concentración</label>
                    <Input
                      placeholder="Ej. 875/125 mg"
                      value={item.dosage}
                      onChange={(e) => updateItem(index, 'dosage', e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-slate-600">Frecuencia</label>
                    <Input
                      placeholder="Ej. C/ 12 horas"
                      value={item.frequency}
                      onChange={(e) => updateItem(index, 'frequency', e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-end justify-between space-x-1">
                    <div className="flex-1">
                      <label className="text-[11px] font-semibold text-slate-600">Duración</label>
                      <Input
                        placeholder="Ej. 7 días"
                        value={item.duration}
                        onChange={(e) => updateItem(index, 'duration', e.target.value)}
                        className="h-8 text-xs bg-white"
                      />
                    </div>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition mb-0.5"
                        title="Eliminar medicamento"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-500">Indicaciones para el paciente (opcional)</label>
                  <Input
                    placeholder="Ej. Tomar inmediatamente después del almuerzo con un vaso de agua."
                    value={item.instructions || ''}
                    onChange={(e) => updateItem(index, 'instructions', e.target.value)}
                    className="h-7 text-xs bg-white"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Validity & General Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Vigencia del Récipe</label>
              <select
                value={validityDays}
                onChange={(e) => setValidityDays(Number(e.target.value))}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs focus:ring-2 focus:ring-sky-500"
              >
                <option value={7}>7 Días (Tratamiento agudo)</option>
                <option value={15}>15 Días</option>
                <option value={30}>30 Días (Estándar)</option>
                <option value={60}>60 Días (Patología crónica)</option>
                <option value={90}>90 Días</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">Indicaciones y Cuidados Generales</label>
              <Input
                placeholder="Ej. Mantener hidratación adecuada, evitar exposición al sol."
                value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                className="h-9 text-xs bg-white"
              />
            </div>
          </div>

          {/* Actions: Generar Archivo PDF al lado de Imprimir con Huella */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <Fingerprint className="w-4 h-4 text-emerald-600" />
              <span>Requiere huella dactilar del teléfono para emitir</span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
              <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleRequestAuthentication('PDF')}
                disabled={isSubmitting}
                className="border-sky-600 text-sky-700 hover:bg-sky-50 flex items-center space-x-1.5"
              >
                <FileDown className="w-4 h-4 text-sky-600" />
                <span>Generar Archivo en PDF</span>
              </Button>
              <Button
                type="button"
                variant="medical"
                onClick={() => handleRequestAuthentication('PRINT')}
                disabled={isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-500 text-white flex items-center space-x-1.5 shadow-sm"
              >
                <Fingerprint className="w-4 h-4 text-white" />
                <span>{isSubmitting ? 'Procesando...' : 'Firmar con Huella / Imprimir'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Biometric Authenticator Modal (Fingerprint Scanner) */}
      <BiometricSignatureModal
        isOpen={isBiometricModalOpen}
        onClose={() => setIsBiometricModalOpen(false)}
        onAuthenticated={handleBiometricSuccess}
        patientName={patientName}
        documentType="Récipe Médico Oficial (Rp.)"
      />
    </Modal>
  );
}
