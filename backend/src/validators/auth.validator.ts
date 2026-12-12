import { z } from 'zod';
import { Role } from '@prisma/client';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Correo electrónico no válido'),
    password: z.string().min(8, 'La contraseña debe contener al menos 8 caracteres'),
    firstName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
    lastName: z.string().min(2, 'El apellido debe tener al menos 2 caracteres'),
    role: z.nativeEnum(Role).default(Role.PATIENT),
    // Patient Profile details
    identificationNumber: z.string().optional(),
    dateOfBirth: z.string().optional(),
    gender: z.string().optional(),
    phone: z.string().optional(),
    // Doctor Profile details
    licenseNumber: z.string().optional(),
    specialty: z.string().optional(),
    consultationFee: z.number().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Correo electrónico no válido'),
    password: z.string().min(1, 'La contraseña es obligatoria'),
  }),
});
