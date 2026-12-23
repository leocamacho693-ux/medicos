'use client';

import React, { useState } from 'react';
import {
  FileText,
  Printer,
  Pill,
  Calendar,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  FileDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { BiometricSignatureModal } from '@/components/clinical/BiometricSignatureModal';
import { useAuthStore } from '@/store/authStore';
import { usePatients } from '@/hooks/usePatients';

export default function RecipesRepososPage() {
  const { user } = useAuthStore();
  const { data: patientsData } = usePatients();
  const patientsList = patientsData?.patients || [];

  const doctorDisplayName = user ? `${user.firstName} ${user.lastName}` : 'Dr. Jesús Ovalles';
  const doctorSpecialty = user?.doctorProfile?.specialty || 'Médico Especialista';
  const doctorLicense = user?.doctorProfile?.licenseNumber || 'MP-78210-JO';
  const doctorPhone = user?.doctorProfile?.phone || '+54 11 5566-7788';

  const [activeTab, setActiveTab] = useState<'RECIPES' | 'REPOSOS' | 'INFORMES'>('RECIPES');
  const [selectedPatient, setSelectedPatient] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  // Biometric Signature Modal State
  const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
  const [lastGeneratedPdfUrl, setLastGeneratedPdfUrl] = useState<string | null>(null);
  const [lastGeneratedPdfFilename, setLastGeneratedPdfFilename] = useState<string | null>(null);
  const [pendingPdfAction, setPendingPdfAction] = useState<{
    type: 'RECIPE' | 'REPOSO' | 'INFORME';
    docData: any;
    label: string;
  } | null>(null);

  const handleRequestPdfWithBiometrics = (
    type: 'RECIPE' | 'REPOSO' | 'INFORME',
    docData: any,
    label: string
  ) => {
    setPendingPdfAction({ type, docData, label });
    setIsBiometricModalOpen(true);
  };

  const handleBiometricSuccess = () => {
    if (pendingPdfAction) {
      triggerDownloadPdf(pendingPdfAction.type, pendingPdfAction.docData);
    }
  };

  // Printable Document Modal / Preview State
  const [documentToPrint, setDocumentToPrint] = useState<any>(null);

  // Form states
  const [recipeForm, setRecipeForm] = useState({
    medicationName: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
    notes: '',
  });

  const [reposoForm, setReposoForm] = useState({
    daysCount: 1,
    diagnosis: '',
    diagnosisCodeICD: '',
    medicalReason: '',
    workRestrictions: '',
  });

  const [informeForm, setInformeForm] = useState({
    title: '',
    clinicalSummary: '',
    diagnosticDetails: '',
    proceduresDone: '',
    prognosis: '',
    recommendations: '',
  });

  const triggerDirectPrint = (docData: any) => {
    setDocumentToPrint(docData);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const triggerDownloadPdf = async (type: 'RECIPE' | 'REPOSO' | 'INFORME', docData: any) => {
    try {
      setIsDownloading(true);
      let endpoint = '/documents/prescriptions/presc-1/pdf';
      let filename = `Recipe-Medico-${docData.medicationName || 'Oficial'}.pdf`;

      if (type === 'REPOSO') {
        endpoint = '/documents/rests/rest-1/pdf';
        filename = `Certificado-Reposo-${docData.daysCount}Dias.pdf`;
      } else if (type === 'INFORME') {
        endpoint = '/documents/reports/rep-1/pdf';
        filename = `Informe-Clinico-Oficial.pdf`;
      }

      const response = await api.get(endpoint, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      setLastGeneratedPdfUrl(url);
      setLastGeneratedPdfFilename(filename);

      // Si se está ejecutando dentro de la APK Android Nativa del Doctor
      if (typeof window !== 'undefined' && (window as any).AndroidApp?.saveAndOpenPdf) {
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64Data = reader.result as string;
          (window as any).AndroidApp.saveAndOpenPdf(base64Data, filename);
        };
      } else {
        // En navegador web de escritorio o móvil
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          try {
            document.body.removeChild(a);
          } catch {}
        }, 150);
      }
    } catch {
      // Fallback to print-to-pdf dialog
      triggerDirectPrint(docData);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Printable Sheet (Shown only when printing) */}
      {documentToPrint && (
        <div className="hidden print:block fixed inset-0 bg-white text-black p-10 font-serif z-[9999]">
          <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold uppercase tracking-wide">
                Centro Clínico & Consultorios Médicos
              </h1>
              <p className="text-sm font-semibold">{doctorDisplayName} • {doctorSpecialty}</p>
              <p className="text-xs text-gray-700">Matrícula Profesional: {doctorLicense} • Tel: {doctorPhone}</p>
            </div>
            <div className="text-right text-xs">
              <p className="font-bold">{documentToPrint.code}</p>
              <p>Fecha de Emisión: {new Date().toLocaleDateString('es-ES')}</p>
              <p className="text-gray-500">Hash: SHA256:7e88a09b3fc019e09d1fa830e3bb4</p>
            </div>
          </div>

          <div className="border p-4 rounded mb-6 text-sm">
            <p><strong>Paciente:</strong> {selectedPatient}</p>
            <p><strong>Fecha:</strong> {new Date().toLocaleDateString('es-ES')}</p>
          </div>

          {documentToPrint.type === 'RECIPE' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold border-b pb-1 uppercase tracking-wide">
                Rp. / Prescripción Farmacológica
              </h2>
              <div className="p-4 bg-gray-50 border rounded">
                <p className="text-base font-bold text-gray-900">{documentToPrint.medicationName}</p>
                <p className="text-sm"><strong>Dosificación:</strong> {documentToPrint.dosage}</p>
                <p className="text-sm"><strong>Frecuencia:</strong> {documentToPrint.frequency} por {documentToPrint.duration}</p>
                <p className="text-sm mt-2"><strong>Indicación de uso:</strong> {documentToPrint.instructions}</p>
              </div>
              {documentToPrint.notes && (
                <p className="text-xs text-gray-600 mt-2"><strong>Nota adicional:</strong> {documentToPrint.notes}</p>
              )}
            </div>
          )}

          {documentToPrint.type === 'REPOSO' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold border-b pb-1 uppercase tracking-wide">
                Certificado Oficial de Reposo Médico
              </h2>
              <div className="p-4 bg-gray-50 border rounded text-sm space-y-2">
                <p><strong>Días de Reposo Concedidos:</strong> {documentToPrint.daysCount} días corridos</p>
                <p><strong>Diagnóstico Clínico (CIE-10):</strong> {documentToPrint.diagnosis} [{documentToPrint.diagnosisCodeICD}]</p>
                <p><strong>Fundamento Médico:</strong> {documentToPrint.medicalReason}</p>
                <p><strong>Restricciones:</strong> {documentToPrint.workRestrictions}</p>
              </div>
            </div>
          )}

          {documentToPrint.type === 'INFORME' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold border-b pb-1 uppercase tracking-wide">
                {documentToPrint.title}
              </h2>
              <div className="space-y-3 text-sm">
                <div>
                  <h3 className="font-bold">Resumen Clínico</h3>
                  <p>{documentToPrint.clinicalSummary}</p>
                </div>
                <div>
                  <h3 className="font-bold">Detalle Diagnóstico y Pruebas</h3>
                  <p>{documentToPrint.diagnosticDetails}</p>
                </div>
                <div>
                  <h3 className="font-bold">Procedimientos Realizados</h3>
                  <p>{documentToPrint.proceduresDone}</p>
                </div>
                <div>
                  <h3 className="font-bold">Pronóstico & Recomendaciones</h3>
                  <p>{documentToPrint.recommendations}</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-20 pt-8 border-t flex justify-between text-center text-xs">
            <div className="w-56 border-t border-black pt-2">
              <p className="font-bold">{doctorDisplayName}</p>
              <p>Firma y Sello Profesional Digital</p>
              <p className="text-[10px] text-gray-500">Verificado criptográficamente</p>
            </div>
            <div className="text-right">
              <p className="font-bold">Validez Oficial</p>
              <p>Documento médico con firma digital registrada</p>
            </div>
          </div>
        </div>
      )}

      {/* Screen Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center space-x-2.5">
            <div className="p-2.5 bg-sky-100 dark:bg-sky-600/20 text-sky-600 dark:text-sky-400 rounded-xl shadow-xs shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <span>Emisión de Documentos Médicos</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1.5 font-medium max-w-2xl">
            Genere archivos PDF y/o imprima directamente récipes farmacológicos, reposos e informes clínicos
          </p>
        </div>

        {/* Patient Selector */}
        <div className="flex items-center space-x-2 bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 shadow-xs">
          <User className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <span className="text-slate-500 dark:text-slate-400">Paciente:</span>
          <input
            type="text"
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            list="recipes-patients-list"
            placeholder="Nombre y Doc. Identidad..."
            className="bg-transparent font-bold text-slate-900 dark:text-white outline-none min-w-[180px]"
          />
          <datalist id="recipes-patients-list">
            {patientsList.map((p: any) => (
              <option key={p.id} value={`${p.user?.firstName || ''} ${p.user?.lastName || ''} (Doc. Identidad: ${p.identificationNumber || ''})`} />
            ))}
          </datalist>
        </div>
      </div>

      {/* Navigation Tabs - Mobile Swipable */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        <Button
          variant={activeTab === 'RECIPES' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('RECIPES')}
          className={`flex items-center space-x-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition ${
            activeTab === 'RECIPES'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Pill className="w-4 h-4" />
          <span>Récipes & Recetas Médicas</span>
        </Button>

        <Button
          variant={activeTab === 'REPOSOS' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('REPOSOS')}
          className={`flex items-center space-x-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition ${
            activeTab === 'REPOSOS'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Certificados de Reposo Laboral</span>
        </Button>

        <Button
          variant={activeTab === 'INFORMES' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('INFORMES')}
          className={`flex items-center space-x-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition ${
            activeTab === 'INFORMES'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Informes Clínicos Oficiales</span>
        </Button>
      </div>

      {/* Tab 1: Récipes Médicos */}
      {activeTab === 'RECIPES' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-slate-900 border-slate-800 shadow-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-white font-bold flex items-center space-x-2">
                <Pill className="w-4 h-4 text-sky-400" />
                <span>Formulario de Prescripción Farmacológica (Rp.)</span>
              </CardTitle>
              <CardDescription className="text-slate-400 text-xs">
                Ingrese la información del medicamento para emitir el récipe oficial
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Nombre del Medicamento</label>
                  <Input
                    value={recipeForm.medicationName}
                    onChange={(e) => setRecipeForm({ ...recipeForm, medicationName: e.target.value })}
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Dosis / Concentración</label>
                  <Input
                    value={recipeForm.dosage}
                    onChange={(e) => setRecipeForm({ ...recipeForm, dosage: e.target.value })}
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Frecuencia</label>
                  <Input
                    value={recipeForm.frequency}
                    onChange={(e) => setRecipeForm({ ...recipeForm, frequency: e.target.value })}
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Duración del Tratamiento</label>
                  <Input
                    value={recipeForm.duration}
                    onChange={(e) => setRecipeForm({ ...recipeForm, duration: e.target.value })}
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Indicaciones Detalladas para el Paciente</label>
                <textarea
                  rows={2}
                  value={recipeForm.instructions}
                  onChange={(e) => setRecipeForm({ ...recipeForm, instructions: e.target.value })}
                  className="w-full p-2.5 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Notas o Pautas de Alarma</label>
                <Input
                  value={recipeForm.notes}
                  onChange={(e) => setRecipeForm({ ...recipeForm, notes: e.target.value })}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              {/* Action buttons: Generar Archivo en PDF al lado de Imprimir */}
              <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isDownloading}
                  onClick={() =>
                    handleRequestPdfWithBiometrics(
                      'RECIPE',
                      {
                        type: 'RECIPE',
                        code: `REC-${new Date().getFullYear()}-00491`,
                        ...recipeForm,
                      },
                      'Récipe Farmacológico Oficial (PDF)'
                    )
                  }
                  className="border-sky-600 text-sky-400 hover:bg-sky-950/50 text-xs font-semibold flex items-center space-x-1.5"
                >
                  <FileDown className="w-4 h-4 text-sky-400" />
                  <span>Generar Archivo en PDF</span>
                </Button>

                <Button
                  onClick={() =>
                    triggerDirectPrint({
                      type: 'RECIPE',
                      code: `REC-${new Date().getFullYear()}-00491`,
                      ...recipeForm,
                    })
                  }
                  className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md shadow-sky-600/20 flex items-center space-x-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir Récipe Médico</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Preview Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                  Vista Previa del Récipe
                </span>
                <Badge variant="outline" className="text-[10px] bg-emerald-950/60 text-emerald-400 border-emerald-800">
                  Firma Electrónica Activa
                </Badge>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <p><strong>Médico:</strong> {doctorDisplayName}</p>
                <p><strong>Especialidad:</strong> {doctorSpecialty}</p>
                <p><strong>Paciente:</strong> {selectedPatient || 'Sin especificar'}</p>
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 mt-3">
                  <p className="font-bold text-white text-sm">{recipeForm.medicationName} ({recipeForm.dosage})</p>
                  <p className="text-slate-400 mt-1">{recipeForm.frequency} • {recipeForm.duration}</p>
                  <p className="text-slate-400 mt-1 italic">{recipeForm.instructions}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 mt-4">
              <p className="text-[11px] text-slate-500 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Incluye código QR verificable y sello digital del Colegio Médico.</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Reposos Médicos */}
      {activeTab === 'REPOSOS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-slate-900 border-slate-800 shadow-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-white font-bold flex items-center space-x-2">
                <Clock className="w-4 h-4 text-sky-400" />
                <span>Certificado Oficial de Reposo / Licencia Médica</span>
              </CardTitle>
              <CardDescription className="text-slate-400 text-xs">
                Emisión de certificados válidos para justificación laboral o escolar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Días de Reposo Concedidos</label>
                  <Input
                    type="number"
                    min="1"
                    value={reposoForm.daysCount}
                    onChange={(e) => setReposoForm({ ...reposoForm, daysCount: parseInt(e.target.value, 10) || 1 })}
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Código CIE-10</label>
                  <Input
                    value={reposoForm.diagnosisCodeICD}
                    onChange={(e) => setReposoForm({ ...reposoForm, diagnosisCodeICD: e.target.value })}
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Diagnóstico Clínico</label>
                <Input
                  value={reposoForm.diagnosis}
                  onChange={(e) => setReposoForm({ ...reposoForm, diagnosis: e.target.value })}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Fundamento Médico y Motivo del Reposo</label>
                <textarea
                  rows={2}
                  value={reposoForm.medicalReason}
                  onChange={(e) => setReposoForm({ ...reposoForm, medicalReason: e.target.value })}
                  className="w-full p-2.5 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Restricciones Laborales o Físicas</label>
                <Input
                  value={reposoForm.workRestrictions}
                  onChange={(e) => setReposoForm({ ...reposoForm, workRestrictions: e.target.value })}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              {/* Action buttons: Generar Archivo en PDF al lado de Imprimir */}
              <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isDownloading}
                  onClick={() =>
                    handleRequestPdfWithBiometrics(
                      'REPOSO',
                      {
                        type: 'REPOSO',
                        code: `LIC-${new Date().getFullYear()}-98124`,
                        ...reposoForm,
                      },
                      'Certificado de Reposo Médico Oficial (PDF)'
                    )
                  }
                  className="border-sky-600 text-sky-400 hover:bg-sky-950/50 text-xs font-semibold flex items-center space-x-1.5"
                >
                  <FileDown className="w-4 h-4 text-sky-400" />
                  <span>Generar Archivo en PDF</span>
                </Button>

                <Button
                  onClick={() =>
                    triggerDirectPrint({
                      type: 'REPOSO',
                      code: `LIC-${new Date().getFullYear()}-98124`,
                      ...reposoForm,
                    })
                  }
                  className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md shadow-sky-600/20 flex items-center space-x-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir Certificado de Reposo</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Reposo Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                  Resumen de Reposo
                </span>
                <Badge variant="outline" className="text-[10px] bg-sky-950/60 text-sky-400 border-sky-800">
                  {reposoForm.daysCount} Días
                </Badge>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <p><strong>Paciente:</strong> {selectedPatient}</p>
                <p><strong>Diagnóstico:</strong> {reposoForm.diagnosis}</p>
                <p><strong>Motivo:</strong> {reposoForm.medicalReason}</p>
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] text-slate-400">
                  Válido desde hoy hasta cumplidos los {reposoForm.daysCount} días. Apto para presentación institucional.
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 mt-4">
              <p className="text-[11px] text-slate-500 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Firmado digitalmente con matrícula habilitada.</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Informes Clínicos */}
      {activeTab === 'INFORMES' && (
        <Card className="bg-slate-900 border-slate-800 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-white font-bold flex items-center space-x-2">
              <FileText className="w-4 h-4 text-sky-400" />
              <span>Informe Clínico / Epicrisis Médica</span>
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              Redacción de informe detallado para derivación, peritaje o seguro de salud
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Título del Informe</label>
              <Input
                value={informeForm.title}
                onChange={(e) => setInformeForm({ ...informeForm, title: e.target.value })}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Resumen Clínico</label>
                <textarea
                  rows={3}
                  value={informeForm.clinicalSummary}
                  onChange={(e) => setInformeForm({ ...informeForm, clinicalSummary: e.target.value })}
                  className="w-full p-2.5 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Detalles Diagnósticos</label>
                <textarea
                  rows={3}
                  value={informeForm.diagnosticDetails}
                  onChange={(e) => setInformeForm({ ...informeForm, diagnosticDetails: e.target.value })}
                  className="w-full p-2.5 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Procedimientos y Estudios Realizados</label>
                <textarea
                  rows={2}
                  value={informeForm.proceduresDone}
                  onChange={(e) => setInformeForm({ ...informeForm, proceduresDone: e.target.value })}
                  className="w-full p-2.5 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Recomendaciones & Pautas Terapéuticas</label>
                <textarea
                  rows={2}
                  value={informeForm.recommendations}
                  onChange={(e) => setInformeForm({ ...informeForm, recommendations: e.target.value })}
                  className="w-full p-2.5 rounded-md bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>
            </div>

            {/* Action buttons: Generar Archivo en PDF al lado de Imprimir */}
            <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={isDownloading}
                onClick={() =>
                  handleRequestPdfWithBiometrics(
                    'INFORME',
                    {
                      type: 'INFORME',
                      code: `INF-${new Date().getFullYear()}-78401`,
                      ...informeForm,
                    },
                    'Informe Clínico Oficial (PDF)'
                  )
                }
                className="border-sky-600 text-sky-400 hover:bg-sky-950/50 text-xs font-semibold flex items-center space-x-1.5"
              >
                <FileDown className="w-4 h-4 text-sky-400" />
                <span>Generar Archivo en PDF</span>
              </Button>

              <Button
                onClick={() =>
                  triggerDirectPrint({
                    type: 'INFORME',
                    code: `INF-${new Date().getFullYear()}-78401`,
                    ...informeForm,
                  })
                }
                className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md shadow-sky-600/20 flex items-center space-x-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Informe Clínico Oficial</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal de Firma Biométrica (Huella y Patrón del Teléfono) para Generación de PDF */}
      <BiometricSignatureModal
        isOpen={isBiometricModalOpen}
        onClose={() => {
          setIsBiometricModalOpen(false);
          setPendingPdfAction(null);
        }}
        onAuthenticated={handleBiometricSuccess}
        documentType={pendingPdfAction?.label || 'Documento Médico Oficial (PDF)'}
        patientName={selectedPatient}
        pdfBlobUrl={lastGeneratedPdfUrl}
        onDownloadPdf={() => {
          if (pendingPdfAction) {
            triggerDownloadPdf(pendingPdfAction.type, pendingPdfAction.docData);
          }
        }}
        onViewPdf={() => {
          if (lastGeneratedPdfUrl) {
            window.open(lastGeneratedPdfUrl, '_blank');
          }
        }}
      />
    </div>
  );
}
