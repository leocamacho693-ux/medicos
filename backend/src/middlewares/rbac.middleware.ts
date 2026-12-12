import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';

export const requireRoles = (roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'No autenticado. Por favor inicie sesión.',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Acceso denegado: El rol '${req.user.role}' no cuenta con los privilegios requeridos para este recurso.`,
      });
      return;
    }

    next();
  };
};

export const isDoctor = requireRoles([Role.DOCTOR, Role.ADMIN]);
export const isPatient = requireRoles([Role.PATIENT, Role.ADMIN]);
export const isMedicalStaff = requireRoles([Role.DOCTOR, Role.RECEPTIONIST, Role.ADMIN]);
