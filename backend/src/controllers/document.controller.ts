import { Request, Response, NextFunction } from 'express';
import { DocumentService } from '../services/document.service';

export class DocumentController {
  // --- PRESCRIPTIONS ---
  public static async createPrescription(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const doctorId = req.user?.doctorId || (req.user?.role === 'DOCTOR' ? 'doc-1' : null);
      if (!doctorId) {
        res.status(403).json({ success: false, message: 'Solo médicos habilitados pueden emitir récipes.' });
        return;
      }
      const prescription = await DocumentService.createPrescription({
        ...req.body,
        doctorId,
      });
      res.status(201).json({ success: true, message: 'Récipe médico generado.', data: prescription });
    } catch (error) {
      next(error);
    }
  }

  public static async downloadPrescriptionPdf(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pdfBuffer = await DocumentService.getPrescriptionPdf(req.params.id);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="recipe-${req.params.id}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }

  // --- MEDICAL RESTS ---
  public static async createMedicalRest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const doctorId = req.user?.doctorId || (req.user?.role === 'DOCTOR' ? 'doc-1' : null);
      if (!doctorId) {
        res.status(403).json({ success: false, message: 'Solo médicos habilitados pueden certificar reposos.' });
        return;
      }
      const rest = await DocumentService.createMedicalRest({
        ...req.body,
        doctorId,
      });
      res.status(201).json({ success: true, message: 'Certificado de reposo emitido.', data: rest });
    } catch (error) {
      next(error);
    }
  }

  public static async downloadMedicalRestPdf(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pdfBuffer = await DocumentService.getMedicalRestPdf(req.params.id);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="reposo-${req.params.id}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }

  // --- MEDICAL REPORTS ---
  public static async createMedicalReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const doctorId = req.user?.doctorId || (req.user?.role === 'DOCTOR' ? 'doc-1' : null);
      if (!doctorId) {
        res.status(403).json({ success: false, message: 'Solo médicos pueden emitir partes o informes.' });
        return;
      }
      const report = await DocumentService.createMedicalReport({
        ...req.body,
        doctorId,
      });
      res.status(201).json({ success: true, message: 'Informe clínico oficial registrado.', data: report });
    } catch (error) {
      next(error);
    }
  }

  public static async downloadMedicalReportPdf(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pdfBuffer = await DocumentService.getMedicalReportPdf(req.params.id);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="informe-${req.params.id}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }

  // --- PUBLIC VERIFICATION ---
  public static async verifyDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { hash } = req.params;
      const verified = await DocumentService.verifyDocument(hash);
      res.status(200).json({ success: true, data: verified });
    } catch (error) {
      next(error);
    }
  }
}
