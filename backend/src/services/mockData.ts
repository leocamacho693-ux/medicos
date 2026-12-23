import bcrypt from 'bcryptjs';

const salt = bcrypt.genSaltSync(10);
const defaultPasswordHash = bcrypt.hashSync('Password123!', salt);

export const mockUsers = [
  {
    id: 'user-doc-3',
    email: 'jesus.ovalles@medicoaldia.com',
    passwordHash: defaultPasswordHash,
    firstName: 'Dr. Jesús',
    lastName: 'Ovalles',
    role: 'DOCTOR' as const,
    avatarUrl: '',
    isActive: true,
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

export const mockPatients: any[] = [];
export const mockAppointments: any[] = [];
export const mockMedicalRecords: any[] = [];
export const mockPrescriptions: any[] = [];
export const mockStudies: any[] = [];
export const mockInvoices: any[] = [];
export const mockSurgeries: any[] = [];
