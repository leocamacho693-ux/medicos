import { Router } from 'express';
import { FinanceController } from '../controllers/finance.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { isDoctor } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticateJWT);

router.get('/invoices', FinanceController.getInvoices);
router.post('/invoices/:id/pay', FinanceController.payInvoice);
router.get('/summary', isDoctor, FinanceController.getSummary);

export default router;
