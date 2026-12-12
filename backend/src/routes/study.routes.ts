import { Router } from 'express';
import { StudyController } from '../controllers/study.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

router.use(authenticateJWT);

router.post('/upload', upload.single('file'), StudyController.uploadStudy);
router.get('/patient/:patientId', StudyController.getStudiesByPatient);
router.get('/:id', StudyController.getStudyById);
router.patch('/:id/notes', StudyController.updateNotes);

export default router;
