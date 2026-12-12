import { Router } from 'express';
import { DocumentController } from '../controllers/document.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { isDoctor } from '../middlewares/rbac.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import {
  createMedicalReportSchema,
  createMedicalRestSchema,
  createPrescriptionSchema,
} from '../validators/document.validator';

const router = Router();

// Public verification for QR codes on printed medical documents
router.get('/verify/:hash', DocumentController.verifyDocument);

// Authenticated document routes
router.use(authenticateJWT);

// Prescriptions (Récipes)
router.post('/prescriptions', isDoctor, validateRequest(createPrescriptionSchema), DocumentController.createPrescription);
router.get('/prescriptions/:id/pdf', DocumentController.downloadPrescriptionPdf);

// Medical Rest (Reposos)
router.post('/rests', isDoctor, validateRequest(createMedicalRestSchema), DocumentController.createMedicalRest);
router.get('/rests/:id/pdf', DocumentController.downloadMedicalRestPdf);

// Medical Reports (Informes)
router.post('/reports', isDoctor, validateRequest(createMedicalReportSchema), DocumentController.createMedicalReport);
router.get('/reports/:id/pdf', DocumentController.downloadMedicalReportPdf);

export default router;
