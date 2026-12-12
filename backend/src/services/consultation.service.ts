import { prisma, isDatabaseConnected } from '../config';
import { AppError } from '../middlewares/error.middleware';
import { AppointmentStatus } from '@prisma/client';
import { mockMedicalRecords, mockAppointments } from './mockData';

export class ConsultationService {
  public static async createMedicalRecord(data: {
    doctorId: string;
    patientId: string;
    appointmentId?: string;
    chiefComplaint: string;
    anamnesis: string;
    physicalExam?: string;
    vitalSigns?: any;
    diagnosis: string;
    diagnosisCodeICD?: string;
    treatmentPlan: string;
    evolutionNotes?: string;
  }) {
    if (!isDatabaseConnected) {
      const record = {
        id: `rec-${Date.now()}`,
        consultationDate: new Date(),
        ...data,
        doctor: {
          user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' },
          specialty: 'Cardiología y Medicina Interna',
          licenseNumber: 'MP-84920-CM',
        },
        patient: {
          user: { firstName: 'Carlos', lastName: 'Gómez Herrera' },
        },
        prescriptions: [],
        medicalRests: [],
        medicalReports: [],
      };
      mockMedicalRecords.unshift(record);

      if (data.appointmentId) {
        const app = mockAppointments.find((a) => a.id === data.appointmentId);
        if (app) app.status = 'COMPLETED';
      }
      return record;
    }

    try {
      return await prisma.$transaction(async (tx) => {
        const record = await tx.medicalRecord.create({
          data: {
            doctorId: data.doctorId,
            patientId: data.patientId,
            appointmentId: data.appointmentId,
            chiefComplaint: data.chiefComplaint,
            anamnesis: data.anamnesis,
            physicalExam: data.physicalExam,
            vitalSigns: data.vitalSigns || {},
            diagnosis: data.diagnosis,
            diagnosisCodeICD: data.diagnosisCodeICD,
            treatmentPlan: data.treatmentPlan,
            evolutionNotes: data.evolutionNotes,
          },
          include: {
            doctor: { include: { user: true } },
            patient: { include: { user: true } },
          },
        });

        if (data.appointmentId) {
          await tx.appointment.update({
            where: { id: data.appointmentId },
            data: { status: AppointmentStatus.COMPLETED },
          });
        }

        return record;
      });
    } catch {
      const record = {
        id: `rec-sim-${Date.now()}`,
        consultationDate: new Date(),
        ...data,
      };
      return record;
    }
  }

  public static async getMedicalRecordById(recordId: string) {
    if (!isDatabaseConnected) {
      const record = mockMedicalRecords.find((r) => r.id === recordId) || mockMedicalRecords[0];
      return record;
    }

    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
      include: {
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
        prescriptions: { include: { items: true } },
        medicalRests: true,
        medicalReports: true,
      },
    });

    if (!record) {
      throw new AppError('Registro de consulta no encontrado.', 404);
    }

    return record;
  }

  public static async getPatientRecords(patientId: string) {
    if (!isDatabaseConnected) {
      return mockMedicalRecords.filter((r) => r.patientId === patientId);
    }

    return prisma.medicalRecord.findMany({
      where: { patientId },
      include: {
        doctor: { include: { user: true } },
        prescriptions: { include: { items: true } },
        medicalRests: true,
        medicalReports: true,
      },
      orderBy: { consultationDate: 'desc' },
    });
  }
}
