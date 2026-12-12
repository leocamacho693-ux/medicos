import { Router } from 'express';
import { ConsultationController } from '../controllers/consultation.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { isDoctor } from '../middlewares/rbac.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { createMedicalRecordSchema } from '../validators/consultation.validator';

const router = Router();

router.use(authenticateJWT);

router.post('/', isDoctor, validateRequest(createMedicalRecordSchema), ConsultationController.createMedicalRecord);
router.get('/record/:id', ConsultationController.getRecordById);
router.get('/patient/:patientId', ConsultationController.getPatientHistory);

export default router;
