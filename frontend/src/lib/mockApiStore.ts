// In-memory & stateless token store for Next.js App Router fallback on Vercel

export interface MockUserRecord {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'DOCTOR' | 'PATIENT' | 'RECEPTIONIST';
  avatarUrl: string;
  isActive: boolean;
  doctorId?: string;
  patientId?: string;
  doctorProfile: any;
  patientProfile: any;
}

const g = globalThis as unknown as { __medicoStoreClean?: ReturnType<typeof createInitialStore> };

function createInitialStore() {
  const users: MockUserRecord[] = [
    {
      id: 'user-doc-3',
      email: 'jesus.ovalles@medicoaldia.com',
      password: 'Password123!',
      firstName: 'Dr. Jesús',
      lastName: 'Ovalles',
      role: 'DOCTOR',
      avatarUrl: '',
      isActive: true,
      doctorId: 'doc-3',
      doctorProfile: {
        id: 'doc-3',
        userId: 'user-doc-3',
        licenseNumber: 'MP-78210-JO',
        specialty: 'Médico Especialista',
        phone: '+54 11 5566-7788',
        bio: 'Médico especialista en atención integral, telemedicina y control de pacientes.',
        consultationFee: 80.0,
        signatureUrl: '',
        stampUrl: '',
        digitalSealHash: 'SHA256:8899fa00bc1928ef9021',
      },
      patientProfile: null,
    },
  ];

  const patients: any[] = [];
  const appointments: any[] = [];
  const medicalRecords: any[] = [];
  const prescriptions: any[] = [];
  const rests: any[] = [];
  const reports: any[] = [];
  const studies: any[] = [];
  const invoices: any[] = [];
  const surgeries: any[] = [];

  const adminDoctors: any[] = [
    {
      id: 'doc-3',
      name: 'Dr. Jesús Ovalles',
      specialty: 'Médico Especialista',
      licenseNumber: 'MP-78210-JO',
      email: 'jesus.ovalles@medicoaldia.com',
      phone: '+54 11 5566-7788',
      avatarUrl: '',
      plan: 'CLINIC',
      monthlyFee: 0,
      status: 'ACTIVE',
      licenseExpiry: '2027-12-31',
      patientsCount: 0,
      consultationsCount: 0,
      prescriptionsCount: 0,
      lastActive: 'Activo ahora',
      biometricActive: true,
    },
  ];

  return { users, patients, appointments, medicalRecords, prescriptions, rests, reports, studies, invoices, surgeries, adminDoctors };
}

export function getStore() {
  if (!g.__medicoStoreClean) {
    g.__medicoStoreClean = createInitialStore();
  }
  return g.__medicoStoreClean;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  doctorId?: string;
  patientId?: string;
}

export function createStatelessToken(payload: TokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `medico.${body}.v1`;
}

export function decodeStatelessToken(authHeader: string | null): TokenPayload | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const json = Buffer.from(parts[1], 'base64url').toString('utf8');
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}
