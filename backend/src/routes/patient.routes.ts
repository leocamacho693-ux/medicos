import { Router } from 'express';
import { PatientController } from '../controllers/patient.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { isDoctor, isPatient } from '../middlewares/rbac.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { createAppointmentSchema, updatePatientSchema, createPatientSchema } from '../validators/patient.validator';

const router = Router();

router.use(authenticateJWT);

// Patients directory (for doctors)
router.get('/', isDoctor, PatientController.listPatients);
router.post('/', isDoctor, validateRequest(createPatientSchema), PatientController.createPatient);
router.get('/medical-centers/list', PatientController.getMedicalCenters);
router.get('/me', isPatient, PatientController.getMyPatientProfile);
router.get('/:id', PatientController.getPatientById);
router.put('/:id', validateRequest(updatePatientSchema), PatientController.updatePatient);

// Appointments
router.get('/appointments/list', PatientController.getAppointments);
router.post('/appointments', validateRequest(createAppointmentSchema), PatientController.createAppointment);
router.patch('/appointments/:id/status', PatientController.updateAppointmentStatus);

export default router;
