import { Request, Response, NextFunction } from 'express';

export interface DoctorServiceItem {
  id: string;
  name: string;
  specialty: string;
  licenseNumber: string;
  email: string;
  phone: string;
  avatarUrl: string;
  plan: 'PROFESSIONAL' | 'CLINIC' | 'BASIC';
  monthlyFee: number;
  status: 'ACTIVE' | 'TRIAL' | 'EXPIRING_SOON' | 'SUSPENDED';
  licenseExpiry: string;
  patientsCount: number;
  consultationsCount: number;
  prescriptionsCount: number;
  lastActive: string;
  biometricActive: boolean;
}

export const mockAdminDoctors: DoctorServiceItem[] = [
  {
    id: 'doc-3',
    name: 'Dr. Jesús Ovalles',
    specialty: 'Médico Especialista',
    licenseNumber: 'MP-78210-JO',
    email: 'jesus.ovalles@medicoaldia.com',
    phone: '+54 11 5566-7788',
    avatarUrl: '',
    plan: 'CLINIC',
    monthlyFee: 0,
    status: 'ACTIVE',
    licenseExpiry: '2027-12-31',
    patientsCount: 0,
    consultationsCount: 0,
    prescriptionsCount: 0,
    lastActive: 'En línea',
    biometricActive: true,
  },
];

export class AdminController {
  public static async listDoctors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = (req.query.search as string || '').toLowerCase();
      const status = req.query.status as string;

      let list = [...mockAdminDoctors];

      if (search) {
        list = list.filter(
          (d) =>
            d.name.toLowerCase().includes(search) ||
            d.specialty.toLowerCase().includes(search) ||
            d.licenseNumber.toLowerCase().includes(search) ||
            d.email.toLowerCase().includes(search)
        );
      }

      if (status && status !== 'ALL') {
        list = list.filter((d) => d.status === status);
      }

      const totalDoctors = mockAdminDoctors.length;
      const activeDoctors = mockAdminDoctors.filter((d) => d.status === 'ACTIVE').length;
      const trialDoctors = mockAdminDoctors.filter((d) => d.status === 'TRIAL').length;
      const suspendedDoctors = mockAdminDoctors.filter((d) => d.status === 'SUSPENDED').length;
      const monthlyRevenue = mockAdminDoctors
        .filter((d) => d.status === 'ACTIVE' || d.status === 'EXPIRING_SOON')
        .reduce((sum, d) => sum + d.monthlyFee, 0);

      res.status(200).json({
        success: true,
        data: {
          kpis: {
            totalDoctors,
            activeDoctors,
            trialDoctors,
            suspendedDoctors,
            monthlyRevenue,
            totalConsultations: 374,
            totalPrescriptions: 236,
          },
          doctors: list,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateDoctorStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, plan, licenseExpiry } = req.body;

      const doc = mockAdminDoctors.find((d) => d.id === id);
      if (!doc) {
        res.status(404).json({ success: false, message: 'Doctor no encontrado.' });
        return;
      }

      if (status) doc.status = status;
      if (plan) {
        doc.plan = plan;
        doc.monthlyFee = plan === 'CLINIC' ? 150 : plan === 'PROFESSIONAL' ? 95 : 45;
      }
      if (licenseExpiry) doc.licenseExpiry = licenseExpiry;

      res.status(200).json({
        success: true,
        message: `Servicio de ${doc.name} actualizado con éxito.`,
        data: doc,
      });
    } catch (error) {
      next(error);
    }
  }
}
