export type Role = 'ADMIN' | 'DOCTOR' | 'PATIENT' | 'RECEPTIONIST';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export type AppointmentType = 'IN_PERSON' | 'TELEMEDICINE';

export type StudyType =
  | 'XRAY'
  | 'CT_SCAN'
  | 'MRI'
  | 'ULTRASOUND'
  | 'LABORATORY'
  | 'CARDIOLOGY'
  | 'PATHOLOGY'
  | 'OTHER';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CARD' | 'CASH' | 'BANK_TRANSFER' | 'INSURANCE' | 'DIGITAL_WALLET';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  avatarUrl?: string;
  isActive: boolean;
  doctorId?: string;
  patientId?: string;
  doctorProfile?: DoctorProfile;
  patientProfile?: PatientProfile;
}

export interface DoctorProfile {
  id: string;
  userId: string;
  licenseNumber: string;
  specialty: string;
  phone?: string;
  bio?: string;
  consultationFee: number;
  signatureUrl?: string;
  stampUrl?: string;
  digitalSealHash?: string;
  securityPin?: string;
  securityPattern?: string;
  biometricRegistered?: boolean;
  user?: User;
}

export interface PatientProfile {
  id: string;
  userId: string;
  identificationNumber: string;
  dateOfBirth: string;
  gender: string;
  bloodType?: string;
  phone?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  address?: string;
  allergies?: string;
  chronicConditions?: string;
  currentMedications?: string;
  treatmentStatus?: string;
  treatmentNotes?: string;
  medicalCenter?: string;
  consultorioRoom?: string;
  user?: User;
  appointments?: Appointment[];
  medicalRecords?: MedicalRecord[];
  studies?: MedicalStudy[];
  prescriptions?: Prescription[];
  _count?: {
    appointments: number;
    medicalRecords: number;
    studies: number;
  };
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctor?: DoctorProfile;
  patientId: string;
  patient?: PatientProfile;
  dateTime: string;
  durationMinutes: number;
  status: AppointmentStatus;
  type: AppointmentType;
  reason: string;
  meetingUrl?: string;
  notes?: string;
  invoice?: Invoice;
}

export interface VitalSigns {
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  weight?: number;
  height?: number;
  bmi?: number;
  oxygenSaturation?: number;
}

export interface MedicalRecord {
  id: string;
  appointmentId?: string;
  doctorId: string;
  doctor?: DoctorProfile;
  patientId: string;
  patient?: PatientProfile;
  consultationDate: string;
  chiefComplaint: string;
  anamnesis: string;
  physicalExam?: string;
  vitalSigns?: VitalSigns;
  diagnosis: string;
  diagnosisCodeICD?: string;
  treatmentPlan: string;
  evolutionNotes?: string;
  prescriptions?: Prescription[];
  medicalRests?: MedicalRest[];
  medicalReports?: MedicalReport[];
  createdAt: string;
}

export interface PrescriptionItem {
  id?: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface Prescription {
  id: string;
  medicalRecordId?: string;
  doctorId: string;
  doctor?: DoctorProfile;
  patientId: string;
  patient?: PatientProfile;
  code: string;
  generalNotes?: string;
  validUntil: string;
  verificationHash: string;
  items: PrescriptionItem[];
  createdAt: string;
}

export interface MedicalRest {
  id: string;
  medicalRecordId?: string;
  doctorId: string;
  doctor?: DoctorProfile;
  patientId: string;
  patient?: PatientProfile;
  certificateCode: string;
  startDate: string;
  endDate: string;
  daysCount: number;
  diagnosis: string;
  diagnosisCodeICD?: string;
  medicalReason: string;
  workRestrictions?: string;
  verificationHash: string;
  createdAt: string;
}

export interface MedicalReport {
  id: string;
  medicalRecordId?: string;
  doctorId: string;
  doctor?: DoctorProfile;
  patientId: string;
  patient?: PatientProfile;
  reportCode: string;
  title: string;
  clinicalSummary: string;
  diagnosticDetails: string;
  proceduresDone?: string;
  prognosis?: string;
  recommendations: string;
  verificationHash: string;
  createdAt: string;
}

export interface DicomMetadata {
  seriesInstanceUID?: string;
  modality?: string;
  sequence?: string;
  sliceThickness?: string;
  patientOrientation?: string;
  kvp?: number;
  windowWidth?: number;
  windowCenter?: number;
}

export interface MedicalStudy {
  id: string;
  patientId: string;
  patient?: PatientProfile;
  doctorId?: string;
  doctor?: DoctorProfile;
  title: string;
  studyType: StudyType;
  studyDate: string;
  facilityName?: string;
  fileUrl: string;
  thumbnailUrl?: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  dicomMetadata?: DicomMetadata;
  radiologistNotes?: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patient?: PatientProfile;
  doctorId: string;
  doctor?: DoctorProfile;
  appointmentId?: string;
  appointment?: Appointment;
  subtotal: number;
  tax: number;
  totalAmount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  concept: string;
  createdAt: string;
}
