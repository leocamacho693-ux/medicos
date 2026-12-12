import { z } from 'zod';

export const createPrescriptionSchema = z.object({
  body: z.object({
    medicalRecordId: z.string().optional(),
    patientId: z.string().min(1, 'ID de paciente requerido'),
    validityDays: z.union([z.number(), z.string().transform(Number)]).optional().default(30),
    generalNotes: z.string().optional(),
    items: z
      .array(
        z.object({
          medicationName: z.string().min(1, 'Nombre de medicamento requerido'),
          dosage: z.string().min(1, 'Dosis requerida (ej. 500mg)'),
          frequency: z.string().min(1, 'Frecuencia requerida (ej. Cada 8 horas)'),
          duration: z.string().min(1, 'Duración requerida (ej. 7 días)'),
          instructions: z.string().optional(),
        })
      )
      .min(1, 'Debe incluir al menos un medicamento en la receta'),
  }),
});

export const createMedicalRestSchema = z.object({
  body: z.object({
    medicalRecordId: z.string().optional(),
    patientId: z.string().min(1, 'ID de paciente requerido'),
    startDate: z.string().min(1, 'Fecha de inicio requerida'),
    daysCount: z.union([z.number(), z.string().transform(Number)]),
    diagnosis: z.string().min(1, 'Diagnóstico requerido'),
    diagnosisCodeICD: z.string().optional(),
    medicalReason: z.string().min(1, 'Causa médica requerida'),
    workRestrictions: z.string().optional(),
  }),
});

export const createMedicalReportSchema = z.object({
  body: z.object({
    medicalRecordId: z.string().optional(),
    patientId: z.string().min(1, 'ID de paciente requerido'),
    title: z.string().min(1, 'Título del informe requerido'),
    clinicalSummary: z.string().min(1, 'Resumen clínico requerido'),
    diagnosticDetails: z.string().min(1, 'Detalles diagnósticos requeridos'),
    proceduresDone: z.string().optional(),
    prognosis: z.string().optional(),
    recommendations: z.string().min(1, 'Recomendaciones requeridas'),
  }),
});
