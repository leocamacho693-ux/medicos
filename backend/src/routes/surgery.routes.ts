import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { isDoctor } from '../middlewares/rbac.middleware';
import { mockSurgeries } from '../services/mockData';

const router = Router();
router.use(authenticateJWT);

// List all scheduled surgeries
router.get('/', isDoctor, (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: mockSurgeries,
  });
});

// Schedule new surgery
router.post('/', isDoctor, (req: Request, res: Response) => {
  const {
    patientId,
    patientName,
    identificationNumber,
    procedureName,
    operatingRoom,
    dateTime,
    durationEstimatedMinutes,
    anesthesiaType,
    preOpInstructions,
    surgicalNotes,
  } = req.body;

  const newSurgery = {
    id: `surg-${Date.now()}`,
    patientId: patientId || 'pat-1',
    patientName: patientName || 'Paciente Quirúrgico',
    identificationNumber: identificationNumber || '34.890.120',
    doctorId: req.user?.doctorId || 'doc-1',
    doctorName: 'Dra. Elena Martínez Sola',
    procedureName,
    operatingRoom: operatingRoom || 'Quirófano Central 1',
    dateTime: new Date(dateTime || Date.now() + 86400000 * 2),
    durationEstimatedMinutes: durationEstimatedMinutes ? parseInt(durationEstimatedMinutes, 10) : 60,
    anesthesiaType: anesthesiaType || 'General Inhalatoria',
    status: 'PROGRAMADA',
    preOpInstructions: preOpInstructions || 'Ayuno mínimo de 8 horas.',
    surgicalNotes: surgicalNotes || '',
  };

  mockSurgeries.unshift(newSurgery);

  res.status(201).json({
    success: true,
    message: 'Cirugía programada exitosamente en Quirófano.',
    data: newSurgery,
  });
});

// Update surgery status
router.patch('/:id/status', isDoctor, (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const surgery = mockSurgeries.find((s) => s.id === id);
  if (!surgery) {
    res.status(404).json({ success: false, message: 'Registro quirúrgico no encontrado.' });
    return;
  }

  surgery.status = status;
  res.status(200).json({
    success: true,
    message: 'Estado quirúrgico actualizado.',
    data: surgery,
  });
});

export default router;
