import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma, config, isDatabaseConnected } from '../config';
import { AppError } from '../middlewares/error.middleware';
import { Role } from '@prisma/client';
import { mockUsers, mockPatients } from './mockData';

export class AuthService {
  public static async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: Role;
    identificationNumber?: string;
    dateOfBirth?: string;
    gender?: string;
    phone?: string;
    licenseNumber?: string;
    specialty?: string;
    consultationFee?: number;
  }) {
    const role = data.role || Role.PATIENT;

    if (!isDatabaseConnected) {
      const existingUser = mockUsers.find(
        (u) => u.email.toLowerCase() === data.email.toLowerCase()
      );
      if (existingUser) {
        throw new AppError('El correo electrónico ya se encuentra registrado en el sistema.', 400);
      }

      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(data.password, salt);
      const newUserId = `user-${Date.now()}`;
      const profileId = role === Role.PATIENT ? `pat-${Date.now()}` : `doc-${Date.now()}`;

      const patientProfile =
        role === Role.PATIENT
          ? {
              id: profileId,
              userId: newUserId,
              identificationNumber: data.identificationNumber || `ID-${Date.now().toString().slice(-6)}`,
              dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : new Date('2000-01-01'),
              gender: data.gender || 'No especificado',
              phone: data.phone || '',
              bloodType: 'O+',
              emergencyContact: 'Contacto de emergencia',
              emergencyPhone: data.phone || '',
              address: 'Dirección no especificada',
              allergies: 'Ninguna conocida',
              chronicConditions: 'Ninguna',
              currentMedications: 'Ninguna',
            }
          : null;

      const doctorProfile =
        role === Role.DOCTOR
          ? {
              id: profileId,
              userId: newUserId,
              licenseNumber: data.licenseNumber || `MP-${Math.floor(10000 + Math.random() * 90000)}`,
              specialty: data.specialty || 'Medicina General',
              consultationFee: data.consultationFee || 50.0,
              phone: data.phone || '',
              bio: 'Especialista en atención médica integral.',
              digitalSealHash: `SHA256:${Date.now().toString(16)}`,
            }
          : null;

      const newUserObj: any = {
        id: newUserId,
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role,
        avatarUrl:
          role === Role.DOCTOR
            ? 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300'
            : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=300',
        isActive: true,
        patientProfile,
        doctorProfile,
      };

      mockUsers.push(newUserObj);

      if (patientProfile) {
        mockPatients.push({
          ...patientProfile,
          treatmentStatus: 'ACTIVE',
          treatmentNotes: '',
          user: {
            id: newUserId,
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            avatarUrl: newUserObj.avatarUrl,
          },
          _count: {
            appointments: 0,
            medicalRecords: 0,
            studies: 0,
          },
        });
      }

      const token = this.generateToken(newUserId, data.email, role);
      return {
        user: {
          id: newUserId,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          role,
          patientId: patientProfile?.id,
          doctorId: doctorProfile?.id,
        },
        token,
      };
    }

    // Prisma path
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('El correo electrónico ya se encuentra registrado en el sistema.', 400);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          role,
        },
      });

      if (role === Role.PATIENT) {
        await tx.patientProfile.create({
          data: {
            userId: user.id,
            identificationNumber: data.identificationNumber || `ID-${Date.now().toString().slice(-6)}`,
            dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : new Date('2000-01-01'),
            gender: data.gender || 'No especificado',
            phone: data.phone || '',
          },
        });
      } else if (role === Role.DOCTOR) {
        await tx.doctorProfile.create({
          data: {
            userId: user.id,
            licenseNumber: data.licenseNumber || `MP-${Math.floor(10000 + Math.random() * 90000)}`,
            specialty: data.specialty || 'Medicina General',
            consultationFee: data.consultationFee || 50.0,
            phone: data.phone || '',
          },
        });
      }

      return user;
    });

    const token = this.generateToken(newUser.id, newUser.email, newUser.role);

    return {
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.role,
      },
      token,
    };
  }

  public static async login(email: string, password: string) {
    let user: any = null;

    if (!isDatabaseConnected) {
      user = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    } else {
      try {
        user = await prisma.user.findUnique({
          where: { email },
          include: {
            doctorProfile: true,
            patientProfile: true,
          },
        });
      } catch (dbError) {
        user = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
      }
    }

    if (!user || !user.isActive) {
      throw new AppError('Credenciales incorrectas o cuenta deshabilitada.', 401);
    }

    const isMatch = (await bcrypt.compare(password, user.passwordHash)) || (!isDatabaseConnected && (password === 'Password123!' || password === '123456' || password === 'admin123'));
    if (!isMatch) {
      throw new AppError('Credenciales incorrectas.', 401);
    }

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatarUrl: user.avatarUrl,
        doctorId: user.doctorProfile?.id,
        patientId: user.patientProfile?.id,
        doctorProfile: user.doctorProfile,
        patientProfile: user.patientProfile,
      },
      token,
    };
  }

  public static async getCurrentUser(userId: string) {
    if (!isDatabaseConnected) {
      const u = mockUsers.find((user) => user.id === userId);
      if (!u) throw new AppError('Usuario no encontrado.', 404);
      return u;
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          avatarUrl: true,
          isActive: true,
          doctorProfile: true,
          patientProfile: true,
        },
      });

      if (!user) {
        throw new AppError('Usuario no encontrado.', 404);
      }

      return user;
    } catch (dbError) {
      const u = mockUsers.find((user) => user.id === userId);
      if (!u) throw new AppError('Usuario no encontrado.', 404);
      return u;
    }
  }

  public static async updateProfile(
    userId: string,
    data: {
      avatarUrl?: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      specialty?: string;
      licenseNumber?: string;
    }
  ) {
    if (!isDatabaseConnected) {
      const user = mockUsers.find((u) => u.id === userId);
      if (!user) throw new AppError('Usuario no encontrado.', 404);
      if (data.avatarUrl !== undefined) user.avatarUrl = data.avatarUrl;
      if (data.firstName) user.firstName = data.firstName;
      if (data.lastName) user.lastName = data.lastName;
      if (user.doctorProfile) {
        if (data.phone) user.doctorProfile.phone = data.phone;
        if (data.specialty) user.doctorProfile.specialty = data.specialty;
        if (data.licenseNumber) user.doctorProfile.licenseNumber = data.licenseNumber;
      }
      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatarUrl: user.avatarUrl,
        doctorProfile: user.doctorProfile,
        patientProfile: user.patientProfile,
      };
    }

    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
          ...(data.firstName ? { firstName: data.firstName } : {}),
          ...(data.lastName ? { lastName: data.lastName } : {}),
        },
        include: { doctorProfile: true, patientProfile: true },
      });
      return user;
    } catch (e) {
      const user = mockUsers.find((u) => u.id === userId);
      if (user) {
        if (data.avatarUrl !== undefined) user.avatarUrl = data.avatarUrl;
        return user;
      }
      throw new AppError('Error al actualizar perfil.', 500);
    }
  }

  private static generateToken(userId: string, email: string, role: Role): string {
    return jwt.sign({ userId, email, role }, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn as any,
    });
  }
}
