import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Limpiando toda la base de datos...');

  await prisma.prescriptionItem.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.medicalRest.deleteMany();
  await prisma.medicalReport.deleteMany();
  await prisma.medicalStudy.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.medicalRecord.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.doctorProfile.deleteMany();
  await prisma.patientProfile.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const defaultPassword = await bcrypt.hash('Password123!', salt);

  await prisma.user.create({
    data: {
      email: 'jesus.ovalles@medicoaldia.com',
      passwordHash: defaultPassword,
      firstName: 'Dr. Jesús',
      lastName: 'Ovalles',
      role: Role.DOCTOR,
      avatarUrl: '',
      doctorProfile: {
        create: {
          licenseNumber: 'MP-78210-JO',
          specialty: 'Médico Especialista',
          phone: '+54 11 5566-7788',
          bio: 'Médico especialista en atención integral, telemedicina y control de pacientes.',
          consultationFee: 80.0,
          digitalSealHash: 'SHA256:8899fa00bc1928ef9021',
        },
      },
    },
  });

  console.log('✅ Base de datos limpia. Único usuario activo: jesus.ovalles@medicoaldia.com');
}

main()
  .catch((e) => {
    console.error('❌ Error al limpiar/sembrar base de datos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
