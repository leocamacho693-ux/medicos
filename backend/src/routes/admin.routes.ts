import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';

const router = Router();

router.get('/doctors', AdminController.listDoctors);
router.patch('/doctors/:id/status', AdminController.updateDoctorStatus);

export default router;
