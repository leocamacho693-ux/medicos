import { prisma, isDatabaseConnected } from '../config';
import { AppError } from '../middlewares/error.middleware';
import { ClinicalPdfService } from './pdf.service';
import crypto from 'crypto';
import { mockPrescriptions } from './mockData';

export class DocumentService {
  /**
   * Helper to format doctor header
   */
  private static formatDoctor(doc: any) {
    return {
      fullName: `${doc.user.firstName} ${doc.user.lastName}`,
      specialty: doc.specialty,
      licenseNumber: doc.licenseNumber,
      phone: doc.phone || undefined,
      digitalSealHash: doc.digitalSealHash || undefined,
    };
  }

  /**
   * Helper to format patient data
   */
  private static formatPatient(pat: any) {
    return {
      fullName: `${pat.user.firstName} ${pat.user.lastName}`,
      identificationNumber: pat.identificationNumber,
      dateOfBirth: pat.dateOfBirth,
      gender: pat.gender,
      bloodType: pat.bloodType || undefined,
    };
  }

  // --- PRESCRIPTIONS (RÉCIPES) ---
  public static async createPrescription(data: {
    doctorId: string;
    patientId: string;
    medicalRecordId?: string;
    validityDays?: number;
    generalNotes?: string;
    items: Array<{
      medicationName: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions?: string;
    }>;
  }) {
    const days = data.validityDays || 30;
    const validUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    const code = `REC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const verificationHash = `VFY-REC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    if (!isDatabaseConnected) {
      const newPrescription = {
        id: `presc-${Date.now()}`,
        medicalRecordId: data.medicalRecordId,
        doctorId: data.doctorId,
        patientId: data.patientId,
        code,
        validUntil,
        verificationHash,
        generalNotes: data.generalNotes || 'Tomar los medicamentos según la indicación estricta.',
        items: data.items,
        doctor: {
          user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' },
          specialty: 'Cardiología y Medicina Interna',
          licenseNumber: 'MP-84920-CM',
          phone: '+54 11 4982-9901',
          digitalSealHash: 'SHA256:7e88a09b3fc019e09d1fa830e3bb4',
        },
        patient: {
          user: { firstName: 'Carlos', lastName: 'Gómez Herrera' },
          identificationNumber: '34.890.120',
          bloodType: 'O+',
        },
        createdAt: new Date(),
      };
      mockPrescriptions.unshift(newPrescription);
      return newPrescription;
    }

    return prisma.prescription.create({
      data: {
        doctorId: data.doctorId,
        patientId: data.patientId,
        medicalRecordId: data.medicalRecordId,
        code,
        validUntil,
        verificationHash,
        generalNotes: data.generalNotes,
        items: {
          create: data.items,
        },
      },
      include: {
        items: true,
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
    });
  }

  public static async getPrescriptionPdf(prescriptionId: string): Promise<Buffer> {
    if (!isDatabaseConnected) {
      const p = mockPrescriptions.find((item) => item.id === prescriptionId) || mockPrescriptions[0];
      return ClinicalPdfService.generatePrescription({
        doctor: this.formatDoctor(p.doctor),
        patient: this.formatPatient(p.patient),
        prescriptionCode: p.code,
        validUntil: p.validUntil,
        verificationHash: p.verificationHash,
        items: p.items.map((it: any) => ({
          medicationName: it.medicationName,
          dosage: it.dosage,
          frequency: it.frequency,
          duration: it.duration,
          instructions: it.instructions || undefined,
        })),
        notes: p.generalNotes || undefined,
      });
    }

    const p = await prisma.prescription.findUnique({
      where: { id: prescriptionId },
      include: {
        items: true,
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
    });

    if (!p) throw new AppError('Récipe médico no encontrado.', 404);

    return ClinicalPdfService.generatePrescription({
      doctor: this.formatDoctor(p.doctor),
      patient: this.formatPatient(p.patient),
      prescriptionCode: p.code,
      validUntil: p.validUntil,
      verificationHash: p.verificationHash,
      items: p.items.map((it) => ({
        medicationName: it.medicationName,
        dosage: it.dosage,
        frequency: it.frequency,
        duration: it.duration,
        instructions: it.instructions || undefined,
      })),
      notes: p.generalNotes || undefined,
    });
  }

  // --- MEDICAL REST (REPOSOS) ---
  public static async createMedicalRest(data: {
    doctorId: string;
    patientId: string;
    medicalRecordId?: string;
    startDate: string;
    daysCount: number;
    diagnosis: string;
    diagnosisCodeICD?: string;
    medicalReason: string;
    workRestrictions?: string;
  }) {
    const start = new Date(data.startDate);
    const end = new Date(start.getTime() + (data.daysCount - 1) * 24 * 60 * 60 * 1000);
    const code = `LIC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const verificationHash = `VFY-LIC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    if (!isDatabaseConnected) {
      return {
        id: `rest-${Date.now()}`,
        doctorId: data.doctorId,
        patientId: data.patientId,
        medicalRecordId: data.medicalRecordId,
        certificateCode: code,
        startDate: start,
        endDate: end,
        daysCount: data.daysCount,
        diagnosis: data.diagnosis,
        diagnosisCodeICD: data.diagnosisCodeICD,
        medicalReason: data.medicalReason,
        workRestrictions: data.workRestrictions,
        verificationHash,
        doctor: {
          user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' },
          specialty: 'Cardiología y Medicina Interna',
          licenseNumber: 'MP-84920-CM',
        },
        patient: {
          user: { firstName: 'Carlos', lastName: 'Gómez Herrera' },
          identificationNumber: '34.890.120',
        },
      };
    }

    return prisma.medicalRest.create({
      data: {
        doctorId: data.doctorId,
        patientId: data.patientId,
        medicalRecordId: data.medicalRecordId,
        certificateCode: code,
        startDate: start,
        endDate: end,
        daysCount: data.daysCount,
        diagnosis: data.diagnosis,
        diagnosisCodeICD: data.diagnosisCodeICD,
        medicalReason: data.medicalReason,
        workRestrictions: data.workRestrictions,
        verificationHash,
      },
      include: {
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
    });
  }

  public static async getMedicalRestPdf(restId: string): Promise<Buffer> {
    if (!isDatabaseConnected) {
      return ClinicalPdfService.generateMedicalRest({
        doctor: {
          fullName: 'Dra. Elena Martínez Sola',
          specialty: 'Cardiología y Medicina Interna',
          licenseNumber: 'MP-84920-CM',
          phone: '+54 11 4982-9901',
          digitalSealHash: 'SHA256:7e88a09b3fc019e09d1fa830e3bb4',
        },
        patient: {
          fullName: 'Carlos Gómez Herrera',
          identificationNumber: '34.890.120',
          dateOfBirth: new Date('1988-06-14'),
          gender: 'Masculino',
          bloodType: 'O+',
        },
        certificateCode: 'LIC-2026-98124',
        startDate: new Date(),
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        daysCount: 3,
        diagnosis: 'Reposo médico por síndrome febril y virosis respiratoria aguda',
        diagnosisCodeICD: 'J06.9',
        medicalReason: 'Reposo absoluto en domicilio para recuperación clínica y aislamiento preventivo.',
        workRestrictions: 'Abstenerse de actividades laborales y esfuerzo físico durante el período indicado.',
        verificationHash: 'VFY-LIC-E7A912',
      });
    }

    const r = await prisma.medicalRest.findUnique({
      where: { id: restId },
      include: {
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
    });

    if (!r) throw new AppError('Certificado de reposo no encontrado.', 404);

    return ClinicalPdfService.generateMedicalRest({
      doctor: this.formatDoctor(r.doctor),
      patient: this.formatPatient(r.patient),
      certificateCode: r.certificateCode,
      startDate: r.startDate,
      endDate: r.endDate,
      daysCount: r.daysCount,
      diagnosis: r.diagnosis,
      diagnosisCodeICD: r.diagnosisCodeICD || undefined,
      medicalReason: r.medicalReason,
      workRestrictions: r.workRestrictions || undefined,
      verificationHash: r.verificationHash,
    });
  }

  // --- MEDICAL REPORTS (INFORMES Y PARTES) ---
  public static async createMedicalReport(data: {
    doctorId: string;
    patientId: string;
    medicalRecordId?: string;
    title: string;
    clinicalSummary: string;
    diagnosticDetails: string;
    proceduresDone?: string;
    prognosis?: string;
    recommendations: string;
  }) {
    const code = `INF-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const verificationHash = `VFY-INF-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    if (!isDatabaseConnected) {
      return {
        id: `rep-${Date.now()}`,
        doctorId: data.doctorId,
        patientId: data.patientId,
        medicalRecordId: data.medicalRecordId,
        reportCode: code,
        title: data.title,
        clinicalSummary: data.clinicalSummary,
        diagnosticDetails: data.diagnosticDetails,
        proceduresDone: data.proceduresDone,
        prognosis: data.prognosis,
        recommendations: data.recommendations,
        verificationHash,
        doctor: {
          user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' },
          specialty: 'Cardiología y Medicina Interna',
          licenseNumber: 'MP-84920-CM',
        },
        patient: {
          user: { firstName: 'Carlos', lastName: 'Gómez Herrera' },
          identificationNumber: '34.890.120',
        },
      };
    }

    return prisma.medicalReport.create({
      data: {
        doctorId: data.doctorId,
        patientId: data.patientId,
        medicalRecordId: data.medicalRecordId,
        reportCode: code,
        title: data.title,
        clinicalSummary: data.clinicalSummary,
        diagnosticDetails: data.diagnosticDetails,
        proceduresDone: data.proceduresDone,
        prognosis: data.prognosis,
        recommendations: data.recommendations,
        verificationHash,
      },
      include: {
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
    });
  }

  public static async getMedicalReportPdf(reportId: string): Promise<Buffer> {
    if (!isDatabaseConnected) {
      return ClinicalPdfService.generateMedicalReport({
        doctor: {
          fullName: 'Dra. Elena Martínez Sola',
          specialty: 'Cardiología y Medicina Interna',
          licenseNumber: 'MP-84920-CM',
          phone: '+54 11 4982-9901',
          digitalSealHash: 'SHA256:7e88a09b3fc019e09d1fa830e3bb4',
        },
        patient: {
          fullName: 'Carlos Gómez Herrera',
          identificationNumber: '34.890.120',
          dateOfBirth: new Date('1988-06-14'),
          gender: 'Masculino',
          bloodType: 'O+',
        },
        reportCode: 'INF-2026-78401',
        title: 'Informe Médico de Evaluación Cardiovascular',
        clinicalSummary: 'Paciente evaluado por consultorio externo con diagnóstico de Hipertensión Arterial Grado I. Se constata mejoría sintomática con la pauta terapéutica instaurada.',
        diagnosticDetails: 'Ecocardiograma transtorácico con función sistólica biventricular conservada (FEy 62%). No se aprecian anomalías segmentarias de contractilidad.',
        proceduresDone: 'Ecocardiografía Doppler Color Transtorácica, Electrocardiograma basal de 12 derivaciones.',
        prognosis: 'Favorable con adherencia al tratamiento farmacológico y estilo de vida cardiosaludable.',
        recommendations: 'Continuar con Losartán 50mg/día. Reducción en consumo de sodio. Control ambulatorio en 3 meses.',
        verificationHash: 'VFY-INF-99120A',
      });
    }

    const rep = await prisma.medicalReport.findUnique({
      where: { id: reportId },
      include: {
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
    });

    if (!rep) throw new AppError('Informe médico no encontrado.', 404);

    return ClinicalPdfService.generateMedicalReport({
      doctor: this.formatDoctor(rep.doctor),
      patient: this.formatPatient(rep.patient),
      reportCode: rep.reportCode,
      title: rep.title,
      clinicalSummary: rep.clinicalSummary,
      diagnosticDetails: rep.diagnosticDetails,
      proceduresDone: rep.proceduresDone || undefined,
      prognosis: rep.prognosis || undefined,
      recommendations: rep.recommendations,
      verificationHash: rep.verificationHash,
    });
  }

  // Public verification method for QR Code audits
  public static async verifyDocument(hash: string) {
    if (!isDatabaseConnected) {
      return {
        type: 'RÉCIPE MÉDICO OFICIAL',
        code: 'REC-2026-00491',
        issuedAt: new Date(),
        doctor: 'Dra. Elena Martínez Sola',
        license: 'MP-84920-CM',
        patient: 'Carlos Gómez Herrera',
        status: 'VÁLIDO Y AUTÉNTICO EN EL SISTEMA DE SALUD',
      };
    }

    const [prescription, rest, report] = await Promise.all([
      prisma.prescription.findFirst({
        where: { verificationHash: hash },
        include: { doctor: { include: { user: true } }, patient: { include: { user: true } } },
      }),
      prisma.medicalRest.findFirst({
        where: { verificationHash: hash },
        include: { doctor: { include: { user: true } }, patient: { include: { user: true } } },
      }),
      prisma.medicalReport.findFirst({
        where: { verificationHash: hash },
        include: { doctor: { include: { user: true } }, patient: { include: { user: true } } },
      }),
    ]);

    if (prescription) {
      return {
        type: 'RÉCIPE MÉDICO',
        code: prescription.code,
        issuedAt: prescription.createdAt,
        doctor: `${prescription.doctor.user.firstName} ${prescription.doctor.user.lastName}`,
        license: prescription.doctor.licenseNumber,
        patient: `${prescription.patient.user.firstName} ${prescription.patient.user.lastName}`,
        status: 'VÁLIDO Y AUTÉNTICO',
      };
    }
    if (rest) {
      return {
        type: 'CERTIFICADO DE REPOSO MÉDICO',
        code: rest.certificateCode,
        issuedAt: rest.createdAt,
        doctor: `${rest.doctor.user.firstName} ${rest.doctor.user.lastName}`,
        license: rest.doctor.licenseNumber,
        patient: `${rest.patient.user.firstName} ${rest.patient.user.lastName}`,
        status: 'VÁLIDO Y AUTÉNTICO',
      };
    }
    if (report) {
      return {
        type: 'INFORME CLÍNICO OFICIAL',
        code: report.reportCode,
        issuedAt: report.createdAt,
        doctor: `${report.doctor.user.firstName} ${report.doctor.user.lastName}`,
        license: report.doctor.licenseNumber,
        patient: `${report.patient.user.firstName} ${report.patient.user.lastName}`,
        status: 'VÁLIDO Y AUTÉNTICO',
      };
    }

    throw new AppError('Código o Hash de verificación no encontrado en los registros oficiales.', 404);
  }
}
