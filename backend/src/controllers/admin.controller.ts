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
    id: 'doc-1',
    name: 'Dra. Elena Martínez Sola',
    specialty: 'Cardiología y Medicina Interna',
    licenseNumber: 'MP-84920-CM',
    email: 'doctor.martinez@mediconnect.com',
    phone: '+54 11 4982-9901',
    avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300',
    plan: 'CLINIC',
    monthlyFee: 150,
    status: 'ACTIVE',
    licenseExpiry: '2027-11-30',
    patientsCount: 84,
    consultationsCount: 142,
    prescriptionsCount: 98,
    lastActive: 'Hace 5 minutos (En línea)',
    biometricActive: true,
  },
  {
    id: 'doc-2',
    name: 'Dr. Alejandro Vargas Mendoza',
    specialty: 'Traumatología y Ortopedia',
    licenseNumber: 'MP-91044-TR',
    email: 'doctor.vargas@mediconnect.com',
    phone: '+54 11 5120-4321',
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
    plan: 'PROFESSIONAL',
    monthlyFee: 95,
    status: 'ACTIVE',
    licenseExpiry: '2027-08-15',
    patientsCount: 62,
    consultationsCount: 88,
    prescriptionsCount: 54,
    lastActive: 'Hace 2 horas',
    biometricActive: true,
  },
  {
    id: 'doc-3',
    name: 'Dra. Camila Benítez',
    specialty: 'Pediatría y Neonatología',
    licenseNumber: 'MP-77312-PD',
    email: 'camila.benitez@medicoaldia.com',
    phone: '+54 11 3901-8822',
    avatarUrl: 'https://images.unsplash.com/photo-1594824813576-965363e76461?auto=format&fit=crop&q=80&w=300',
    plan: 'TRIAL' as any,
    monthlyFee: 0,
    status: 'TRIAL',
    licenseExpiry: '2026-12-05',
    patientsCount: 19,
    consultationsCount: 24,
    prescriptionsCount: 15,
    lastActive: 'Hoy, 14:30',
    biometricActive: true,
  },
  {
    id: 'doc-4',
    name: 'Dr. Roberto Falcone',
    specialty: 'Dermatología Clínica',
    licenseNumber: 'MP-65209-DM',
    email: 'roberto.falcone@medicoaldia.com',
    phone: '+54 11 6022-7711',
    avatarUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300',
    plan: 'PROFESSIONAL',
    monthlyFee: 95,
    status: 'EXPIRING_SOON',
    licenseExpiry: '2026-11-25',
    patientsCount: 45,
    consultationsCount: 71,
    prescriptionsCount: 40,
    lastActive: 'Ayer',
    biometricActive: false,
  },
  {
    id: 'doc-5',
    name: 'Dr. Guillermo Navarro',
    specialty: 'Gastroenterología & Endoscopia',
    licenseNumber: 'MP-54120-GE',
    email: 'guillermo.navarro@medicoaldia.com',
    phone: '+54 11 4110-3399',
    avatarUrl: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&q=80&w=300',
    plan: 'BASIC',
    monthlyFee: 45,
    status: 'SUSPENDED',
    licenseExpiry: '2026-10-15',
    patientsCount: 30,
    consultationsCount: 49,
    prescriptionsCount: 29,
    lastActive: 'Hace 20 días',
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
