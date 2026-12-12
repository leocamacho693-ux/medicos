import { z } from 'zod';

export const createMedicalRecordSchema = z.object({
  body: z.object({
    appointmentId: z.string().optional(),
    patientId: z.string().min(1, 'ID de paciente requerido'),
    chiefComplaint: z.string().min(1, 'El motivo de consulta es requerido'),
    anamnesis: z.string().min(1, 'La anamnesis / antecedentes son requeridos'),
    physicalExam: z.string().optional(),
    vitalSigns: z
      .object({
        bloodPressure: z.string().optional(),
        heartRate: z.union([z.number(), z.string().transform(Number)]).optional(),
        temperature: z.union([z.number(), z.string().transform(Number)]).optional(),
        respiratoryRate: z.union([z.number(), z.string().transform(Number)]).optional(),
        weight: z.union([z.number(), z.string().transform(Number)]).optional(),
        height: z.union([z.number(), z.string().transform(Number)]).optional(),
        bmi: z.union([z.number(), z.string().transform(Number)]).optional(),
        oxygenSaturation: z.union([z.number(), z.string().transform(Number)]).optional(),
      })
      .optional(),
    diagnosis: z.string().min(1, 'El diagnóstico principal es requerido'),
    diagnosisCodeICD: z.string().optional(),
    treatmentPlan: z.string().min(1, 'El plan de tratamiento es requerido'),
    evolutionNotes: z.string().optional(),
  }),
});
