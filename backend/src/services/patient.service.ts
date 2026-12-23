import { prisma, isDatabaseConnected } from '../config';
import { AppError } from '../middlewares/error.middleware';
import { AppointmentStatus, AppointmentType } from '@prisma/client';
import { mockPatients, mockAppointments, mockMedicalRecords, mockPrescriptions, mockStudies, mockInvoices } from './mockData';

export class PatientService {
  public static async listPatients(search?: string, medicalCenter?: string, page = 1, limit = 20) {
    if (!isDatabaseConnected) {
      let filtered = [...mockPatients];
      if (medicalCenter && medicalCenter !== 'ALL') {
        filtered = filtered.filter(
          (p: any) =>
            p.medicalCenter &&
            p.medicalCenter.toLowerCase() === medicalCenter.toLowerCase()
        );
      }
      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.user.firstName.toLowerCase().includes(q) ||
            p.user.lastName.toLowerCase().includes(q) ||
            p.identificationNumber.toLowerCase().includes(q) ||
            p.user.email.toLowerCase().includes(q) ||
            (p.medicalCenter && p.medicalCenter.toLowerCase().includes(q)) ||
            (p.consultorioRoom && p.consultorioRoom.toLowerCase().includes(q))
        );
      }
      return {
        total: filtered.length,
        page: 1,
        totalPages: 1,
        patients: filtered,
      };
    }

    try {
      const skip = (page - 1) * limit;
      const whereClause: any = {};

      if (medicalCenter && medicalCenter !== 'ALL') {
        whereClause.medicalCenter = { equals: medicalCenter, mode: 'insensitive' };
      }

      if (search) {
        whereClause.OR = [
          { identificationNumber: { contains: search, mode: 'insensitive' } },
          { medicalCenter: { contains: search, mode: 'insensitive' } },
          { consultorioRoom: { contains: search, mode: 'insensitive' } },
          { user: { firstName: { contains: search, mode: 'insensitive' } } },
          { user: { lastName: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } },
        ];
      }

      const [total, patients] = await Promise.all([
        prisma.patientProfile.count({ where: whereClause }),
        prisma.patientProfile.findMany({
          where: whereClause,
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                avatarUrl: true,
              },
            },
            _count: {
              select: {
                appointments: true,
                medicalRecords: true,
                studies: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      return {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        patients,
      };
    } catch {
      return {
        total: mockPatients.length,
        page: 1,
        totalPages: 1,
        patients: mockPatients,
      };
    }
  }

  public static async getPatientById(patientId: string) {
    if (!isDatabaseConnected) {
      const p = mockPatients.find((item) => item.id === patientId) || mockPatients[0];
      return {
        ...p,
        medicalRecords: mockMedicalRecords,
        appointments: mockAppointments,
        prescriptions: mockPrescriptions,
        studies: mockStudies,
      };
    }

    try {
      const patient = await prisma.patientProfile.findUnique({
        where: { id: patientId },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatarUrl: true,
            },
          },
          medicalRecords: {
            include: {
              doctor: {
                include: { user: { select: { firstName: true, lastName: true } } },
              },
              prescriptions: { include: { items: true } },
              medicalRests: true,
              medicalReports: true,
            },
            orderBy: { consultationDate: 'desc' },
          },
          studies: {
            orderBy: { studyDate: 'desc' },
          },
          appointments: {
            include: {
              doctor: {
                include: { user: { select: { firstName: true, lastName: true } } },
              },
            },
            orderBy: { dateTime: 'desc' },
          },
          prescriptions: {
            include: {
              items: true,
              doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!patient) {
        throw new AppError('Ficha médica de paciente no encontrada.', 404);
      }

      return patient;
    } catch {
      const p = mockPatients.find((item) => item.id === patientId) || mockPatients[0];
      return {
        ...p,
        medicalRecords: mockMedicalRecords,
        appointments: mockAppointments,
        prescriptions: mockPrescriptions,
        studies: mockStudies,
      };
    }
  }

  public static async updatePatient(patientId: string, data: any) {
    const { firstName, lastName, ...patientData } = data;

    if (!isDatabaseConnected) {
      const p = mockPatients.find((it) => it.id === patientId);
      if (p) {
        if (firstName) p.user.firstName = firstName;
        if (lastName) p.user.lastName = lastName;
        Object.assign(p, patientData);
      }
      return this.getPatientById(patientId);
    }

    const patient = await prisma.patientProfile.findUnique({
      where: { id: patientId },
      include: { user: true },
    });

    if (!patient) {
      throw new AppError('Paciente no encontrado.', 404);
    }

    await prisma.$transaction(async (tx) => {
      if (firstName || lastName) {
        await tx.user.update({
          where: { id: patient.userId },
          data: {
            ...(firstName && { firstName }),
            ...(lastName && { lastName }),
          },
        });
      }

      await tx.patientProfile.update({
        where: { id: patientId },
        data: patientData,
      });
    });

    return this.getPatientById(patientId);
  }

  public static async createPatient(data: {
    firstName: string;
    lastName: string;
    identificationNumber: string;
    phone?: string;
    email?: string;
    medicalCenter: string;
    consultorioRoom?: string;
    dateOfBirth?: string;
    gender?: string;
    bloodType?: string;
    allergies?: string;
    chronicConditions?: string;
    treatmentStatus?: string;
    treatmentNotes?: string;
  }) {
    const newUserId = `user-pat-${Date.now()}`;
    const newProfileId = `pat-${Date.now()}`;

    const newPatient = {
      id: newProfileId,
      userId: newUserId,
      identificationNumber: data.identificationNumber || `ID-${Date.now().toString().slice(-6)}`,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : new Date('1990-01-01'),
      gender: data.gender || 'No especificado',
      bloodType: data.bloodType || 'O+',
      phone: data.phone || '',
      emergencyContact: 'Contacto registrado',
      emergencyPhone: data.phone || '',
      address: 'Dirección no especificada',
      allergies: data.allergies || 'Ninguna conocida',
      chronicConditions: data.chronicConditions || 'Ninguna',
      currentMedications: 'Ninguna',
      medicalCenter: data.medicalCenter || 'Hospital Universitario San Lucas',
      consultorioRoom: data.consultorioRoom || 'Consultorio General',
      treatmentStatus: data.treatmentStatus || 'ACTIVE',
      treatmentNotes: data.treatmentNotes || '',
      user: {
        id: newUserId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || `${data.firstName.toLowerCase()}.${data.lastName.toLowerCase()}@paciente.medicoaldia.com`,
        avatarUrl: '',
      },
      _count: {
        appointments: 0,
        medicalRecords: 0,
        studies: 0,
      },
    };

    if (!isDatabaseConnected) {
      mockPatients.unshift(newPatient);
      return newPatient;
    }

    const email =
      data.email ||
      `${data.firstName.toLowerCase().replace(/\s+/g, '.')}.${Date.now().toString().slice(-4)}@paciente.medicoaldia.com`;
    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.hash('Password123!', 10);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          role: 'PATIENT',
        },
      });

      return tx.patientProfile.create({
        data: {
          userId: user.id,
          identificationNumber: newPatient.identificationNumber,
          dateOfBirth: newPatient.dateOfBirth,
          gender: newPatient.gender,
          bloodType: newPatient.bloodType,
          phone: newPatient.phone,
          allergies: newPatient.allergies,
          chronicConditions: newPatient.chronicConditions,
          medicalCenter: newPatient.medicalCenter,
          consultorioRoom: newPatient.consultorioRoom,
          treatmentStatus: newPatient.treatmentStatus,
          treatmentNotes: newPatient.treatmentNotes,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: {
              appointments: true,
              medicalRecords: true,
              studies: true,
            },
          },
        },
      });
    });

    return created;
  }

  public static async getMedicalCenters(): Promise<string[]> {
    const defaultCenters = [
      'Hospital Universitario San Lucas',
      'Consultorio Privado Dr. Ovalles',
      'Centro Médico Santa Fe',
      'Clínica Sanitas del Valle',
    ];
    if (isDatabaseConnected) {
      try {
        const dbPatients = await prisma.patientProfile.findMany({
          select: { medicalCenter: true },
          distinct: ['medicalCenter'],
        });
        const fromDb = dbPatients.map((p) => p.medicalCenter).filter((c): c is string => Boolean(c));
        return Array.from(new Set([...defaultCenters, ...fromDb]));
      } catch {
        // fallback below
      }
    }
    const fromPatients = mockPatients
      .map((p: any) => p.medicalCenter)
      .filter((c: string) => Boolean(c));
    return Array.from(new Set([...defaultCenters, ...fromPatients]));
  }

  public static async getAppointments(filter: { doctorId?: string; patientId?: string; status?: AppointmentStatus }) {
    if (!isDatabaseConnected) {
      let filtered = [...mockAppointments];
      if (filter.doctorId) filtered = filtered.filter((a) => a.doctorId === filter.doctorId);
      if (filter.patientId) filtered = filtered.filter((a) => a.patientId === filter.patientId);
      if (filter.status) filtered = filtered.filter((a) => a.status === filter.status);
      return filtered;
    }

    try {
      const where: any = {};
      if (filter.doctorId) where.doctorId = filter.doctorId;
      if (filter.patientId) where.patientId = filter.patientId;
      if (filter.status) where.status = filter.status;

      return await prisma.appointment.findMany({
        where,
        include: {
          doctor: {
            include: { user: { select: { firstName: true, lastName: true } } },
          },
          patient: {
            include: { user: { select: { firstName: true, lastName: true, avatarUrl: true } } },
          },
          invoice: {
            select: { id: true, status: true, totalAmount: true },
          },
        },
        orderBy: { dateTime: 'asc' },
      });
    } catch {
      return mockAppointments;
    }
  }

  public static async createAppointment(data: {
    doctorId: string;
    patientId: string;
    dateTime: string;
    durationMinutes?: number;
    type?: AppointmentType;
    reason: string;
    notes?: string;
  }) {
    const appointmentDate = new Date(data.dateTime);

    if (!isDatabaseConnected) {
      const newApp = {
        id: `app-${Date.now()}`,
        doctorId: data.doctorId,
        patientId: data.patientId,
        dateTime: appointmentDate,
        durationMinutes: data.durationMinutes || 30,
        type: data.type || 'IN_PERSON',
        reason: data.reason,
        notes: data.notes || '',
        status: 'CONFIRMED',
        meetingUrl: data.type === 'TELEMEDICINE' ? `https://meet.mediconnect.com/room/${data.doctorId.slice(0, 6)}` : null,
        doctor: {
          id: data.doctorId,
          specialty: 'Medicina Especializada',
          user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' },
        },
        patient: {
          id: data.patientId,
          identificationNumber: '34.890.120',
          user: { firstName: 'Carlos', lastName: 'Gómez Herrera' },
        },
      };
      mockAppointments.unshift(newApp);

      mockInvoices.unshift({
        id: `inv-${Date.now()}`,
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        patientId: data.patientId,
        doctorId: data.doctorId,
        appointmentId: newApp.id,
        subtotal: 75.0,
        tax: 0.0,
        totalAmount: 75.0,
        currency: 'USD',
        status: 'PENDING',
        concept: `Cita Médica: ${data.reason}`,
        patient: { user: { firstName: 'Carlos', lastName: 'Gómez Herrera' } },
        doctor: { user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' } },
        createdAt: new Date(),
      });

      return newApp;
    }

    // Prisma path
    const existing = await prisma.appointment.findFirst({
      where: {
        doctorId: data.doctorId,
        status: { in: [AppointmentStatus.CONFIRMED, AppointmentStatus.PENDING] },
        dateTime: {
          gte: new Date(appointmentDate.getTime() - 25 * 60 * 1000),
          lte: new Date(appointmentDate.getTime() + 25 * 60 * 1000),
        },
      },
    });

    if (existing) {
      throw new AppError('El médico ya posee una cita agendada en ese rango horario.', 409);
    }

    const doctor = await prisma.doctorProfile.findUnique({
      where: { id: data.doctorId },
    });

    const appointment = await prisma.appointment.create({
      data: {
        doctorId: data.doctorId,
        patientId: data.patientId,
        dateTime: appointmentDate,
        durationMinutes: data.durationMinutes || 30,
        type: data.type || AppointmentType.IN_PERSON,
        reason: data.reason,
        notes: data.notes,
        status: AppointmentStatus.CONFIRMED,
        meetingUrl:
          data.type === AppointmentType.TELEMEDICINE
            ? `https://meet.mediconnect.com/room/${data.doctorId.slice(0, 8)}-${data.patientId.slice(0, 8)}`
            : null,
      },
      include: {
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
    });

    if (doctor) {
      await prisma.invoice.create({
        data: {
          invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
          patientId: data.patientId,
          doctorId: data.doctorId,
          appointmentId: appointment.id,
          subtotal: doctor.consultationFee,
          totalAmount: doctor.consultationFee,
          concept: `Consulta Médica: ${data.reason}`,
        },
      });
    }

    return appointment;
  }

  public static async updateAppointmentStatus(appointmentId: string, status: AppointmentStatus) {
    if (!isDatabaseConnected) {
      const app = mockAppointments.find((a) => a.id === appointmentId);
      if (app) app.status = status;
      return app;
    }
    return prisma.appointment.update({
      where: { id: appointmentId },
      data: { status },
    });
  }
}
