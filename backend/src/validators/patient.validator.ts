import { z } from 'zod';

export const updatePatientSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    emergencyContact: z.string().optional(),
    emergencyPhone: z.string().optional(),
    bloodType: z.string().optional(),
    allergies: z.string().optional(),
    chronicConditions: z.string().optional(),
    currentMedications: z.string().optional(),
    medicalCenter: z.string().optional(),
    consultorioRoom: z.string().optional(),
    treatmentStatus: z.string().optional(),
    treatmentNotes: z.string().optional(),
  }),
});

export const createPatientSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, 'El nombre es requerido'),
    lastName: z.string().min(1, 'El apellido es requerido'),
    identificationNumber: z.string().min(1, 'El Documento de Identidad es requerido'),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    medicalCenter: z.string().min(1, 'El Centro Hospitalario o Consultorio es requerido'),
    consultorioRoom: z.string().optional(),
    dateOfBirth: z.string().optional(),
    gender: z.string().optional(),
    bloodType: z.string().optional(),
    allergies: z.string().optional(),
    chronicConditions: z.string().optional(),
    treatmentStatus: z.string().optional(),
    treatmentNotes: z.string().optional(),
  }),
});

export const createAppointmentSchema = z.object({
  body: z.object({
    doctorId: z.string().min(1, 'ID de médico requerido'),
    patientId: z.string().optional(),
    dateTime: z.string().min(1, 'Fecha y hora requerida'),
    durationMinutes: z.union([z.number(), z.string().transform(Number)]).optional().default(30),
    type: z.enum(['IN_PERSON', 'TELEMEDICINE']).default('IN_PERSON'),
    reason: z.string().min(1, 'El motivo de consulta es requerido'),
    notes: z.string().optional(),
  }),
});
