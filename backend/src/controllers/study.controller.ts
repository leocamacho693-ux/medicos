import { Request, Response, NextFunction } from 'express';
import { StudyService } from '../services/study.service';
import { Role } from '@prisma/client';

export class StudyController {
  public static async uploadStudy(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const file = req.file;
      const { patientId, title, studyType, studyDate, facilityName, radiologistNotes, dicomMetadata } = req.body;

      let fileUrl = '';
      if (file) {
        fileUrl = `/uploads/${file.filename}`;
      } else if (req.body.fileUrl) {
        fileUrl = req.body.fileUrl;
      } else {
        res.status(400).json({ success: false, message: 'Se requiere adjuntar un archivo o URL de estudio médico.' });
        return;
      }

      const study = await StudyService.createStudy({
        patientId,
        doctorId: req.user?.doctorId,
        title,
        studyType,
        studyDate: studyDate || new Date().toISOString(),
        facilityName,
        fileUrl,
        thumbnailUrl: fileUrl,
        fileName: file ? file.originalname : 'study-image.jpg',
        fileSize: file ? file.size : 1024 * 1024,
        mimeType: file ? file.mimetype : 'image/jpeg',
        dicomMetadata: dicomMetadata ? (typeof dicomMetadata === 'string' ? JSON.parse(dicomMetadata) : dicomMetadata) : undefined,
        radiologistNotes,
      });

      res.status(201).json({
        success: true,
        message: 'Estudio de imagenología guardado exitosamente.',
        data: study,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getStudiesByPatient(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      let patientId = req.params.patientId;
      if (req.user?.role === Role.PATIENT) {
        patientId = req.user.patientId!;
      }

      if (!patientId) {
        res.status(400).json({ success: false, message: 'ID de paciente requerido.' });
        return;
      }

      const studies = await StudyService.getStudiesByPatient(patientId);
      res.status(200).json({ success: true, data: studies });
    } catch (error) {
      next(error);
    }
  }

  public static async getStudyById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const study = await StudyService.getStudyById(req.params.id);
      res.status(200).json({ success: true, data: study });
    } catch (error) {
      next(error);
    }
  }

  public static async updateNotes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { radiologistNotes } = req.body;
      const updated = await StudyService.updateStudyNotes(id, radiologistNotes);
      res.status(200).json({ success: true, message: 'Notas radiológicas actualizadas.', data: updated });
    } catch (error) {
      next(error);
    }
  }
}
