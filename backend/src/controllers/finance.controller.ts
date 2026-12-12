import { Request, Response, NextFunction } from 'express';
import { FinanceService } from '../services/finance.service';
import { PaymentMethod, PaymentStatus, Role } from '@prisma/client';

export class FinanceController {
  public static async getInvoices(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filter: any = {};
      if (req.user?.role === Role.DOCTOR) {
        filter.doctorId = req.user.doctorId;
      } else if (req.user?.role === Role.PATIENT) {
        filter.patientId = req.user.patientId;
      }

      if (req.query.status) {
        filter.status = req.query.status as PaymentStatus;
      }

      const invoices = await FinanceService.getInvoices(filter);
      res.status(200).json({ success: true, data: invoices });
    } catch (error) {
      next(error);
    }
  }

  public static async payInvoice(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { paymentMethod, transactionId } = req.body;

      const updated = await FinanceService.processPayment({
        invoiceId: id,
        paymentMethod: paymentMethod as PaymentMethod,
        transactionId,
      });

      res.status(200).json({
        success: true,
        message: 'Pago procesado satisfactoriamente.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.doctorId) {
        res.status(403).json({ success: false, message: 'Solo médicos pueden consultar resumen financiero.' });
        return;
      }
      const summary = await FinanceService.getDoctorFinancialSummary(req.user.doctorId);
      res.status(200).json({ success: true, data: summary });
    } catch (error) {
      next(error);
    }
  }
}
