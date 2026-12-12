import { Request, Response, NextFunction } from 'express';
import { PatientService } from '../services/patient.service';
import { AppointmentStatus, AppointmentType, Role } from '@prisma/client';

export class PatientController {
  public static async listPatients(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string;
      const medicalCenter = req.query.medicalCenter as string;
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 20;

      const result = await PatientService.listPatients(search, medicalCenter, page, limit);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  public static async createPatient(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const patient = await PatientService.createPatient(req.body);
      res.status(201).json({
        success: true,
        message: 'Paciente registrado exitosamente en el centro médico.',
        data: patient,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getMedicalCenters(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const centers = await PatientService.getMedicalCenters();
      res.status(200).json({ success: true, data: centers });
    } catch (error) {
      next(error);
    }
  }

  public static async getPatientById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const patientId = req.params.id;
      const patient = await PatientService.getPatientById(patientId);
      res.status(200).json({ success: true, data: patient });
    } catch (error) {
      next(error);
    }
  }

  public static async getMyPatientProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.patientId) {
        res.status(403).json({ success: false, message: 'El usuario actual no posee perfil de paciente.' });
        return;
      }
      const patient = await PatientService.getPatientById(req.user.patientId);
      res.status(200).json({ success: true, data: patient });
    } catch (error) {
      next(error);
    }
  }

  public static async updatePatient(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const patientId = req.params.id || req.user?.patientId;
      if (!patientId) {
        res.status(400).json({ success: false, message: 'ID de paciente requerido.' });
        return;
      }
      const updated = await PatientService.updatePatient(patientId, req.body);
      res.status(200).json({ success: true, message: 'Ficha médica actualizada con éxito.', data: updated });
    } catch (error) {
      next(error);
    }
  }

  public static async getAppointments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filter: any = {};
      if (req.user?.role === Role.DOCTOR) {
        filter.doctorId = req.user.doctorId;
      } else if (req.user?.role === Role.PATIENT) {
        filter.patientId = req.user.patientId;
      }

      if (req.query.status) {
        filter.status = req.query.status as AppointmentStatus;
      }

      const appointments = await PatientService.getAppointments(filter);
      res.status(200).json({ success: true, data: appointments });
    } catch (error) {
      next(error);
    }
  }

  public static async createAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      let patientId = req.body.patientId;
      if (req.user?.role === Role.PATIENT) {
        patientId = req.user.patientId;
      }

      const appointment = await PatientService.createAppointment({
        ...req.body,
        patientId,
      });

      res.status(201).json({
        success: true,
        message: 'Cita médica agendada exitosamente.',
        data: appointment,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateAppointmentStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const updated = await PatientService.updateAppointmentStatus(id, status);
      res.status(200).json({ success: true, message: 'Estado de cita actualizado.', data: updated });
    } catch (error) {
      next(error);
    }
  }
}
