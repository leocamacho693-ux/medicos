import { Router } from 'express';
import authRoutes from './auth.routes';
import patientRoutes from './patient.routes';
import consultationRoutes from './consultation.routes';
import documentRoutes from './document.routes';
import studyRoutes from './study.routes';
import financeRoutes from './finance.routes';
import surgeryRoutes from './surgery.routes';
import adminRoutes from './admin.routes';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/patients', patientRoutes);
apiRouter.use('/consultations', consultationRoutes);
apiRouter.use('/documents', documentRoutes);
apiRouter.use('/studies', studyRoutes);
apiRouter.use('/finance', financeRoutes);
apiRouter.use('/surgeries', surgeryRoutes);
apiRouter.use('/admin', adminRoutes);

export default apiRouter;
