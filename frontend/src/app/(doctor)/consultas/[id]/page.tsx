'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import {
  User,
  AlertTriangle,
  Stethoscope,
  FileText,
  Clock,
  Printer,
  Save,
  CheckCircle,
  FilePlus,
  ShieldAlert,
  ChevronLeft,
  Phone,
  QrCode,
  CheckCircle2,
  PauseCircle,
  Check,
  Building2,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { VitalSignsForm } from '@/components/clinical/VitalSignsForm';
import { PrescriptionGeneratorModal } from '@/components/clinical/PrescriptionGeneratorModal';
import { MedicalRestGeneratorModal } from '@/components/clinical/MedicalRestGeneratorModal';
import { MedicalReportGeneratorModal } from '@/components/clinical/MedicalReportGeneratorModal';
import { PatientPortalAccessModal } from '@/components/clinical/PatientPortalAccessModal';
import { usePatient } from '@/hooks/usePatients';
import { api } from '@/lib/api';
import { calculateAge, formatDate } from '@/lib/utils';
import { VitalSigns } from '@/types';

export default function ClinicalConsultationPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const patientId = params.id as string;
  const appointmentId = searchParams.get('appointmentId') || undefined;

  const { data: patient, isLoading, refetch } = usePatient(patientId);

  // Clinical Consultation Form States
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [anamnesis, setAnamnesis] = useState('');
  const [physicalExam, setPhysicalExam] = useState('');
  const [vitalSigns, setVitalSigns] = useState<VitalSigns>({
    bloodPressure: '120/80',
    heartRate: 72,
    temperature: 36.5,
    respiratoryRate: 16,
    weight: 75,
    height: 1.75,
    bmi: 24.49,
    oxygenSaturation: 98,
  });
  const [diagnosis, setDiagnosis] = useState('');
  const [diagnosisCodeICD, setDiagnosisCodeICD] = useState('');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [evolutionNotes, setEvolutionNotes] = useState('');

  // Modals
  const [isPrescriptionOpen, setIsPrescriptionOpen] = useState(false);
  const [isRestOpen, setIsRestOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isPortalModalOpen, setIsPortalModalOpen] = useState(false);

  // Treatment Status Management State
  const [treatmentStatus, setTreatmentStatus] = useState<string>('ACTIVE');
  const [treatmentNotes, setTreatmentNotes] = useState<string>('');
  const [isSavingTreatment, setIsSavingTreatment] = useState(false);
  const [treatmentSaveSuccess, setTreatmentSaveSuccess] = useState(false);

  useEffect(() => {
    if (patient) {
      setTreatmentStatus(patient.treatmentStatus || 'ACTIVE');
      setTreatmentNotes(patient.treatmentNotes || '');
    }
  }, [patient]);

  const handleSaveTreatmentStatus = async () => {
    try {
      setIsSavingTreatment(true);
      await api.put(`/patients/${patientId}`, {
        treatmentStatus,
        treatmentNotes,
      });
      setTreatmentSaveSuccess(true);
      setTimeout(() => setTreatmentSaveSuccess(false), 3500);
      refetch();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al actualizar el estado de tratamiento.');
    } finally {
      setIsSavingTreatment(false);
    }
  };

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [createdRecordId, setCreatedRecordId] = useState<string | undefined>(undefined);

  const handleSaveConsultation = async () => {
    if (!chiefComplaint || !anamnesis || !diagnosis || !treatmentPlan) {
      alert('Por favor complete los campos obligatorios: Motivo de consulta, Anamnesis, Diagnóstico y Plan terapéutico.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post('/consultations', {
        patientId,
        appointmentId,
        chiefComplaint,
        anamnesis,
        physicalExam,
        vitalSigns,
        diagnosis,
        diagnosisCodeICD,
        treatmentPlan,
        evolutionNotes,
      });

      const record = res.data.data;
      setCreatedRecordId(record.id);
      setSaveSuccess(true);
      refetch();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al guardar la consulta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !patient) {
    return (
      <div className="p-12 text-center text-xs text-slate-400">
        Cargando expediente e historia médica del paciente...
      </div>
    );
  }

  const patientFullName = `${patient.user?.firstName} ${patient.user?.lastName}`;

  return (
    <div className="space-y-5 pb-16">
      {/* Top Patient Header Banner with Clinical Alerts */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start space-x-4">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-500 transition"
            title="Volver"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black text-slate-900">{patientFullName}</h2>
              <Badge variant="outline" className="font-mono text-xs font-bold text-slate-700 bg-slate-50">
                Doc. Identidad: {patient.identificationNumber}
              </Badge>
              <Badge variant="medical" className="text-[10px]">
                {calculateAge(patient.dateOfBirth)} Años ({patient.gender})
              </Badge>
              <Badge variant="destructive" className="font-mono text-[10px]">
                Sangre: {patient.bloodType || 'Desc.'}
              </Badge>
              <span className="inline-flex items-center text-[10px] font-bold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                <Building2 className="w-3 h-3 mr-1 text-sky-600" />
                {patient.medicalCenter || 'Hospital Universitario San Lucas'}
                {patient.consultorioRoom ? ` • ${patient.consultorioRoom}` : ''}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
              {patient.phone ? (
                <a
                  href={`https://wa.me/${patient.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${patient.user?.firstName || ''}, le escribimos desde el consultorio médico Médico al Día.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-emerald-600 font-semibold hover:underline"
                  title="Abrir WhatsApp"
                >
                  <Phone className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  <span>Tel: {patient.phone}</span>
                  <span className="ml-1 text-[9px] bg-emerald-100 text-emerald-700 px-1 py-0.2 rounded font-bold">WhatsApp</span>
                </a>
              ) : (
                <span>Tel: Sin registrar</span>
              )}
              <span>•</span>
              <span>Contacto de Emergencia: {patient.emergencyContact || 'No especificado'}</span>
            </div>
          </div>
        </div>

        {/* Clinical Alert Warning Banner & Portal Access Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {patient.allergies && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <div>
                  <span className="font-bold text-[11px] block">ALERGIAS CONOCIDAS:</span>
                  <span className="font-semibold text-rose-950">{patient.allergies}</span>
                </div>
              </div>
            )}

            {patient.chronicConditions && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <div>
                  <span className="font-bold text-[11px] block">PATOLOGÍAS CRÓNICAS:</span>
                  <span>{patient.chronicConditions}</span>
                </div>
              </div>
            )}
          </div>

          {/* Botón QR y Enlace de WhatsApp para Portal de Paciente */}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setIsPortalModalOpen(true)}
            className="border-emerald-300 text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100 font-semibold text-xs flex items-center space-x-1.5 shrink-0"
            title="Enviar código QR o enlace por WhatsApp para entrar a su portal"
          >
            <QrCode className="w-4 h-4 text-emerald-600" />
            <span>Acceso Portal Paciente (QR / WA)</span>
          </Button>
        </div>
      </div>

      {/* Control y Seguimiento del Estado del Tratamiento del Paciente */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2 inline-block"></span>
              Control de Tratamiento Clínico del Paciente
            </h3>
            <p className="text-xs text-slate-500">
              Indique si el paciente culminó su tratamiento, si fue suspendido, o si requiere chequeo / control periódico.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            {treatmentSaveSuccess && (
              <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center animate-in fade-in">
                <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                ¡Estado actualizado!
              </span>
            )}
            <Button
              type="button"
              size="sm"
              onClick={handleSaveTreatmentStatus}
              disabled={isSavingTreatment}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs h-8 cursor-pointer"
            >
              {isSavingTreatment ? 'Guardando...' : 'Guardar Estado'}
            </Button>
          </div>
        </div>

        {/* Botones de Selección de Estado */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
          {[
            { id: 'ACTIVE', label: 'En Tratamiento Activo', icon: '💊', color: 'border-purple-300 text-purple-800 bg-purple-50 hover:bg-purple-100' },
            { id: 'COMPLETED', label: 'Tratamiento Terminado', icon: '✅', color: 'border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100' },
            { id: 'SUSPENDED', label: 'Tratamiento Suspendido', icon: '⏸️', color: 'border-rose-300 text-rose-800 bg-rose-50 hover:bg-rose-100' },
            { id: 'CHECKUP', label: 'Para Chequeo', icon: '🩺', color: 'border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100' },
            { id: 'CONTROL', label: 'Control Periódico', icon: '📋', color: 'border-sky-300 text-sky-800 bg-sky-50 hover:bg-sky-100' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTreatmentStatus(item.id)}
              className={`p-2.5 rounded-xl text-xs font-bold border transition flex flex-col items-center justify-center text-center space-y-1 cursor-pointer ${
                treatmentStatus === item.id
                  ? `${item.color} ring-2 ring-emerald-500 shadow-sm scale-102`
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Motivo o Notas del Estado */}
        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            Motivo de suspensión, indicaciones para el chequeo o notas de control clínico:
          </label>
          <Input
            value={treatmentNotes}
            onChange={(e) => setTreatmentNotes(e.target.value)}
            placeholder="Ej. Esquema de antibióticos completado. Se suspende medicación por evolución favorable. Próximo chequeo en 3 meses..."
            className="h-8 text-xs bg-slate-50"
          />
        </div>
      </div>

      {/* Tabs: Active Encounter vs EHR History */}
      <Tabs defaultValue="encounter">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <TabsList className="bg-slate-200/70">
            <TabsTrigger value="encounter" className="text-xs">
              <Stethoscope className="w-3.5 h-3.5 mr-1.5 text-sky-600" /> Consulta Médica Actual
            </TabsTrigger>
            <TabsTrigger value="history" className="text-xs">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-indigo-600" /> Historial de Consultas ({patient.medicalRecords?.length || 0})
            </TabsTrigger>
          </TabsList>

          {/* Quick Document Generation Action Buttons */}
          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPrescriptionOpen(true)}
              className="text-xs text-sky-700 border-sky-300 hover:bg-sky-50 font-semibold"
            >
              <FilePlus className="w-3.5 h-3.5 mr-1" /> Emitir Récipe (Rp.)
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsRestOpen(true)}
              className="text-xs text-indigo-700 border-indigo-300 hover:bg-indigo-50 font-semibold"
            >
              <FileText className="w-3.5 h-3.5 mr-1" /> Certificar Reposo
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsReportOpen(true)}
              className="text-xs text-slate-700 border-slate-300 hover:bg-slate-100 font-semibold"
            >
              <Printer className="w-3.5 h-3.5 mr-1" /> Parte / Informe
            </Button>
          </div>
        </div>

        {/* Tab 1: Current Encounter */}
        <TabsContent value="encounter" className="space-y-4 pt-2">
          {saveSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span className="font-semibold text-sm">
                  ¡Consulta médica archivada con éxito en la historia clínica del paciente!
                </span>
              </div>
              <span className="text-[11px] text-emerald-700">Firma electrónica estampada</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left 2 cols: Anamnesis & Findings */}
            <div className="lg:col-span-2 space-y-4">
              {/* Motivo & Anamnesis */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">1. Motivo de Consulta y Anamnesis Próxima</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Motivo Principal de Consulta / Síntoma Guía
                    </label>
                    <Input
                      placeholder="Ej. Dolor precordial opresivo desencadenado por esfuerzo moderado."
                      value={chiefComplaint}
                      onChange={(e) => setChiefComplaint(e.target.value)}
                      className="text-xs bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Enfermedad Actual / Anamnesis Detallada
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Cronología, evolución de síntomas, atenuantes o agravantes, tratamientos previos recibidos..."
                      value={anamnesis}
                      onChange={(e) => setAnamnesis(e.target.value)}
                      className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-sky-500 bg-white"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Physical Exam */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">2. Examen Físico Segmentario</CardTitle>
                </CardHeader>
                <CardContent>
                  <textarea
                    rows={3}
                    placeholder="Cabeza, cuello, tórax/cardiopulmonar (R1-R2, murmullo vesicular), abdomen, extremidades, neurológico..."
                    value={physicalExam}
                    onChange={(e) => setPhysicalExam(e.target.value)}
                    className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-sky-500 bg-white"
                  />
                </CardContent>
              </Card>

              {/* Diagnosis & Treatment Plan */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">3. Juicio Diagnóstico y Conducta Terapéutica</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Diagnóstico Principal
                      </label>
                      <Input
                        placeholder="Ej. Angina de pecho estable clase funcional II"
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                        className="text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Código CIE-10 (Diagnóstico OMS)
                      </label>
                      <Input
                        placeholder="Ej. I20.9"
                        value={diagnosisCodeICD}
                        onChange={(e) => setDiagnosisCodeICD(e.target.value)}
                        className="text-xs bg-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Plan Terapéutico, Estudios Solicitados y Pautas
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Modificaciones de estilo de vida, prescripción farmacológica, solicitud de ecocardiograma, próxima cita..."
                      value={treatmentPlan}
                      onChange={(e) => setTreatmentPlan(e.target.value)}
                      className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-sky-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Notas de Evolución Clínica (Confidencial del médico)
                    </label>
                    <Input
                      placeholder="Observaciones de seguimiento o evolución favorable/desfavorable."
                      value={evolutionNotes}
                      onChange={(e) => setEvolutionNotes(e.target.value)}
                      className="text-xs bg-white"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right 1 col: Vital Signs & Save Action */}
            <div className="space-y-4">
              <VitalSignsForm vitalSigns={vitalSigns} onChange={setVitalSigns} />

              {/* Consultation Save Card */}
              <Card className="bg-slate-900 text-white border-slate-800">
                <CardContent className="p-5 space-y-3">
                  <h4 className="font-bold text-sm text-white">Cierre y Firma de la Consulta</h4>
                  <p className="text-xs text-slate-400">
                    Al guardar la consulta se firmará con su clave criptográfica institucional y se notificará al paciente.
                  </p>

                  <Button
                    onClick={handleSaveConsultation}
                    disabled={isSubmitting}
                    className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold h-10 flex items-center justify-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSubmitting ? 'Guardando...' : 'Firmar y Archivar Consulta'}</span>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Chronological EHR History */}
        <TabsContent value="history" className="space-y-4 pt-2">
          {patient.medicalRecords?.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Este paciente no posee consultas médicas anteriores en el sistema.
            </div>
          ) : (
            patient.medicalRecords?.map((rec) => (
              <Card key={rec.id} className="border-l-4 border-l-sky-600">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-slate-400">
                        {formatDate(rec.consultationDate)} • Atendido por {rec.doctor?.user?.firstName} {rec.doctor?.user?.lastName} ({rec.doctor?.specialty})
                      </span>
                      <CardTitle className="text-base text-slate-900 mt-1">
                        Diagnóstico: {rec.diagnosis} {rec.diagnosisCodeICD && `[CIE: ${rec.diagnosisCodeICD}]`}
                      </CardTitle>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      Consulta Finalizada
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-xs text-slate-700">
                  <p>
                    <strong className="text-slate-900">Motivo:</strong> {rec.chiefComplaint}
                  </p>
                  <p>
                    <strong className="text-slate-900">Anamnesis:</strong> {rec.anamnesis}
                  </p>
                  {rec.physicalExam && (
                    <p>
                      <strong className="text-slate-900">Examen Físico:</strong> {rec.physicalExam}
                    </p>
                  )}
                  <p>
                    <strong className="text-slate-900">Plan de Tratamiento:</strong> {rec.treatmentPlan}
                  </p>

                  {/* Prescriptions issued during this record */}
                  {rec.prescriptions && rec.prescriptions.length > 0 && (
                    <div className="p-3 bg-sky-50 border border-sky-100 rounded-lg space-y-1">
                      <span className="font-bold text-sky-900 block">Récipes Emitidos:</span>
                      {rec.prescriptions.map((presc) => (
                        <div key={presc.id} className="text-[11px] text-sky-800 flex items-center justify-between">
                          <span>N° {presc.code} ({presc.items?.length || 0} fármacos)</span>
                          <a
                            href={`/api/v1/documents/prescriptions/${presc.id}/pdf`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold underline"
                          >
                            Ver PDF
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Clinical Modals */}
      <PrescriptionGeneratorModal
        isOpen={isPrescriptionOpen}
        onClose={() => setIsPrescriptionOpen(false)}
        patientId={patientId}
        patientName={patientFullName}
        medicalRecordId={createdRecordId}
        onSuccess={() => refetch()}
      />

      <MedicalRestGeneratorModal
        isOpen={isRestOpen}
        onClose={() => setIsRestOpen(false)}
        patientId={patientId}
        patientName={patientFullName}
        medicalRecordId={createdRecordId}
        onSuccess={() => refetch()}
      />

      <MedicalReportGeneratorModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        patientId={patientId}
        patientName={patientFullName}
        medicalRecordId={createdRecordId}
        onSuccess={() => refetch()}
      />

      {/* Patient Portal Access Modal (QR & WhatsApp) */}
      <PatientPortalAccessModal
        isOpen={isPortalModalOpen}
        onClose={() => setIsPortalModalOpen(false)}
        patient={patient}
      />
    </div>
  );
}
