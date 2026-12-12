import { prisma } from '../config';
import { AppError } from '../middlewares/error.middleware';
import { StudyType } from '@prisma/client';

export class StudyService {
  public static async createStudy(data: {
    patientId: string;
    doctorId?: string;
    title: string;
    studyType: StudyType;
    studyDate: string;
    facilityName?: string;
    fileUrl: string;
    thumbnailUrl?: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    dicomMetadata?: any;
    radiologistNotes?: string;
  }) {
    return prisma.medicalStudy.create({
      data: {
        patientId: data.patientId,
        doctorId: data.doctorId,
        title: data.title,
        studyType: data.studyType,
        studyDate: new Date(data.studyDate),
        facilityName: data.facilityName,
        fileUrl: data.fileUrl,
        thumbnailUrl: data.thumbnailUrl,
        fileName: data.fileName,
        fileSize: data.fileSize,
        mimeType: data.mimeType,
        dicomMetadata: data.dicomMetadata || {
          modality: data.studyType,
          windowWidth: 2048,
          windowCenter: 1024,
        },
        radiologistNotes: data.radiologistNotes,
      },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });
  }

  public static async getStudiesByPatient(patientId: string) {
    return prisma.medicalStudy.findMany({
      where: { patientId },
      include: {
        doctor: { include: { user: true } },
      },
      orderBy: { studyDate: 'desc' },
    });
  }

  public static async getStudyById(id: string) {
    const study = await prisma.medicalStudy.findUnique({
      where: { id },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });

    if (!study) {
      throw new AppError('Estudio de imagenología médica no encontrado.', 404);
    }

    return study;
  }

  public static async updateStudyNotes(id: string, radiologistNotes: string) {
    return prisma.medicalStudy.update({
      where: { id },
      data: { radiologistNotes },
    });
  }
}
