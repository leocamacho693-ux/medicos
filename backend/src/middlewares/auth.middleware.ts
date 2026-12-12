import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config, prisma, isDatabaseConnected } from '../config';
import { Role } from '@prisma/client';
import { mockUsers } from '../services/mockData';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: Role;
  doctorId?: string;
  patientId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const authenticateJWT = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Acceso no autorizado: Token de autenticación ausente o inválido.',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, config.jwt.secret) as {
      userId: string;
      email: string;
      role: Role;
    };

    // Verify user exists and is active
    let user: any = null;
    if (isDatabaseConnected) {
      try {
        user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          include: {
            doctorProfile: { select: { id: true } },
            patientProfile: { select: { id: true } },
          },
        });
      } catch (e) {
        user = mockUsers.find((u) => u.id === decoded.userId);
      }
    } else {
      user = mockUsers.find((u) => u.id === decoded.userId);
    }

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: 'Sesión no válida o usuario inactivo en el sistema.',
      });
      return;
    }

    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
      doctorId: user.doctorProfile?.id,
      patientId: user.patientProfile?.id,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Sesión expirada o token criptográfico inválido.',
    });
  }
};
