import { Request, Response, NextFunction } from 'express';
import { ConsultationService } from '../services/consultation.service';

export class ConsultationController {
  public static async createMedicalRecord(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const doctorId = req.user?.doctorId || (req.user?.role === 'DOCTOR' ? 'doc-1' : null);
      if (!doctorId) {
        res.status(403).json({ success: false, message: 'Solo médicos habilitados pueden registrar consultas.' });
        return;
      }

      const record = await ConsultationService.createMedicalRecord({
        ...req.body,
        doctorId,
      });

      res.status(201).json({
        success: true,
        message: 'Consulta e historia médica clínica registrada exitosamente.',
        data: record,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getRecordById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const record = await ConsultationService.getMedicalRecordById(req.params.id);
      res.status(200).json({ success: true, data: record });
    } catch (error) {
      next(error);
    }
  }

  public static async getPatientHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const patientId = req.params.patientId || req.user?.patientId;
      if (!patientId) {
        res.status(400).json({ success: false, message: 'ID de paciente requerido.' });
        return;
      }

      const records = await ConsultationService.getPatientRecords(patientId);
      res.status(200).json({ success: true, data: records });
    } catch (error) {
      next(error);
    }
  }
}
