import { PrismaClient, Role, AppointmentStatus, AppointmentType, StudyType, PaymentStatus, PaymentMethod } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting EHR database seeding...');

  // Clean existing tables (in correct order)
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

  // 1. Create Doctor Users & Profiles
  const doctorUser1 = await prisma.user.create({
    data: {
      email: 'doctor.martinez@mediconnect.com',
      passwordHash: defaultPassword,
      firstName: 'Dra. Elena',
      lastName: 'Martínez Sola',
      role: Role.DOCTOR,
      avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300',
      doctorProfile: {
        create: {
          licenseNumber: 'MP-84920-CM',
          specialty: 'Cardiología y Medicina Interna',
          phone: '+54 11 4982-9901',
          bio: 'Especialista en prevención cardiovascular, ecocardiografía Doppler y manejo de hipertensión refractaria. 15 años de experiencia clínica.',
          consultationFee: 75.00,
          signatureUrl: '/signatures/doctor-martinez.png',
          stampUrl: '/stamps/doctor-martinez.png',
          digitalSealHash: 'SHA256:7e88a09b3fc019e09d1fa830e3bb4'
        }
      }
    },
    include: { doctorProfile: true }
  });

  const doctorUser2 = await prisma.user.create({
    data: {
      email: 'doctor.vargas@mediconnect.com',
      passwordHash: defaultPassword,
      firstName: 'Dr. Alejandro',
      lastName: 'Vargas Mendoza',
      role: Role.DOCTOR,
      avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
      doctorProfile: {
        create: {
          licenseNumber: 'MP-91044-TR',
          specialty: 'Traumatología y Ortopedia',
          phone: '+54 11 5120-4321',
          bio: 'Cirujano ortopédico experto en patología de rodilla, cadera y medicina deportiva de alto rendimiento.',
          consultationFee: 80.00,
          signatureUrl: '/signatures/doctor-vargas.png',
          stampUrl: '/stamps/doctor-vargas.png',
          digitalSealHash: 'SHA256:4d70f901ab98f120e3dc9090a12e'
        }
      }
    },
    include: { doctorProfile: true }
  });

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
          consultationFee: 80.00,
          signatureUrl: '/signatures/doctor-ovalles.png',
          stampUrl: '/stamps/doctor-ovalles.png',
          digitalSealHash: 'SHA256:8899fa00bc1928ef9021'
        }
      }
    }
  });

  await prisma.user.create({
    data: {
      email: 'admin@medicoaldia.com',
      passwordHash: defaultPassword,
      firstName: 'Super',
      lastName: 'Administrador',
      role: Role.ADMIN,
      avatarUrl: '',
    }
  });

  // 2. Create Patient Users & Profiles
  const patientUser1 = await prisma.user.create({
    data: {
      email: 'carlos.gomez@gmail.com',
      passwordHash: defaultPassword,
      firstName: 'Carlos',
      lastName: 'Gómez Herrera',
      role: Role.PATIENT,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
      patientProfile: {
        create: {
          identificationNumber: '34.890.120',
          dateOfBirth: new Date('1988-06-14'),
          gender: 'Masculino',
          bloodType: 'O+',
          phone: '+54 11 6789-0123',
          emergencyContact: 'Mariana Herrera (Madre)',
          emergencyPhone: '+54 11 4455-6677',
          address: 'Av. Santa Fe 3420, 4B, CABA',
          allergies: 'Penicilina, Sulfamidas',
          chronicConditions: 'Hipertensión Arterial Grado I',
          currentMedications: 'Losartán 50mg cada 24hs'
        }
      }
    },
    include: { patientProfile: true }
  });

  const patientUser2 = await prisma.user.create({
    data: {
      email: 'sofia.rodriguez@gmail.com',
      passwordHash: defaultPassword,
      firstName: 'Sofía',
      lastName: 'Rodríguez Paz',
      role: Role.PATIENT,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
      patientProfile: {
        create: {
          identificationNumber: '40.231.554',
          dateOfBirth: new Date('1997-03-22'),
          gender: 'Femenino',
          bloodType: 'A+',
          phone: '+54 11 3322-1100',
          emergencyContact: 'Lucas Paz (Hermano)',
          emergencyPhone: '+54 11 9988-7766',
          address: 'Calle Juramento 1850, Belgrano, CABA',
          allergies: 'Ninguna conocida (NKDA)',
          chronicConditions: 'Asma bronquial leve intermitente',
          currentMedications: 'Salbutamol aerosol PRN'
        }
      }
    },
    include: { patientProfile: true }
  });

  const doc1 = doctorUser1.doctorProfile!;
  const doc2 = doctorUser2.doctorProfile!;
  const pat1 = patientUser1.patientProfile!;
  const pat2 = patientUser2.patientProfile!;

  // 3. Create Appointments
  const today = new Date();
  const appointment1 = await prisma.appointment.create({
    data: {
      doctorId: doc1.id,
      patientId: pat1.id,
      dateTime: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      status: AppointmentStatus.COMPLETED,
      type: AppointmentType.IN_PERSON,
      reason: 'Control periódico de presión arterial y ajuste de medicación',
      notes: 'Paciente acude con registro de presión ambulatoria de los últimos 14 días.'
    }
  });

  const appointment2 = await prisma.appointment.create({
    data: {
      doctorId: doc1.id,
      patientId: pat2.id,
      dateTime: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000), // tomorrow
      status: AppointmentStatus.CONFIRMED,
      type: AppointmentType.TELEMEDICINE,
      reason: 'Evaluación de fatiga y taquicardia post-ejercicio',
      meetingUrl: 'https://meet.mediconnect.com/room/doc-martinez-pat-rodriguez'
    }
  });

  const appointment3 = await prisma.appointment.create({
    data: {
      doctorId: doc2.id,
      patientId: pat1.id,
      dateTime: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000), // in 3 days
      status: AppointmentStatus.CONFIRMED,
      type: AppointmentType.IN_PERSON,
      reason: 'Dolor en menisco rodilla derecha tras práctica de running'
    }
  });

  // 4. Create Medical Record for completed appointment
  const record1 = await prisma.medicalRecord.create({
    data: {
      appointmentId: appointment1.id,
      doctorId: doc1.id,
      patientId: pat1.id,
      consultationDate: appointment1.dateTime,
      chiefComplaint: 'Refiere cefalea occipital matutina ocasional y cifras tensionales limítrofes.',
      anamnesis: 'Paciente de 38 años de edad con antecedentes de HTA de 2 años de evolución en tratamiento con Losartán 50mg/día. Niega dolor precordial, disnea ni palpitaciones. Dieta con consumo moderado de sodio.',
      physicalExam: 'Buen estado general, orientado en tiempo y espacio. Ruidos cardíacos rítmicos normofonéticos sin soplos agregados. Murmullo vesicular conservado bilateralmente sin ruidos sobreagregados. Abdomen blando, depresible, no doloroso.',
      vitalSigns: {
        bloodPressure: '138/88 mmHg',
        heartRate: 74,
        temperature: 36.6,
        respiratoryRate: 16,
        weight: 82.5,
        height: 1.78,
        bmi: 26.04,
        oxygenSaturation: 98
      },
      diagnosis: 'Hipertensión esencial grado 1 subóptimamente controlada. Dislipidemia mixta leve.',
      diagnosisCodeICD: 'I10 - Hipertensión Esencial',
      treatmentPlan: 'Se ajusta terapia antihipertensiva. Se solicita perfil lipídico y ecocardiograma transtorácico. Se refuerza restricción de sodio dietario y 150 min de actividad física semanal.',
      evolutionNotes: 'Evolución favorable, sin signos de falla de órgano blanco aguda.'
    }
  });

  // 5. Create Clinical Prescription (Récipe)
  const prescription1 = await prisma.prescription.create({
    data: {
      medicalRecordId: record1.id,
      doctorId: doc1.id,
      patientId: pat1.id,
      code: 'REC-2026-00491',
      validUntil: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000),
      verificationHash: 'VFY-REC-78912-A9F4',
      generalNotes: 'Tomar la medicación siempre a la misma hora en la mañana con abundante agua. No discontinuar sin previa consulta médica.',
      items: {
        create: [
          {
            medicationName: 'Losartán Potásico + Hidroclorotiazida',
            dosage: '50mg / 12.5mg',
            frequency: 'Cada 24 horas',
            duration: '30 días',
            instructions: 'Tomar 1 comprimido por la mañana en ayunas.'
          },
          {
            medicationName: 'Atorvastatina Cálcica',
            dosage: '10mg',
            frequency: 'Cada 24 horas',
            duration: '60 días',
            instructions: 'Tomar 1 comprimido por la noche antes de dormir.'
          }
        ]
      }
    }
  });

  // 6. Create Medical Rest Certificate (Reposo)
  const rest1 = await prisma.medicalRest.create({
    data: {
      medicalRecordId: record1.id,
      doctorId: doc1.id,
      patientId: pat1.id,
      certificateCode: 'LIC-2026-00104',
      startDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000),
      daysCount: 3,
      diagnosis: 'Crisis hipertensiva reactiva transitoria remitida',
      diagnosisCodeICD: 'I10',
      medicalReason: 'Reposo psicofísico obligatorio para estabilización hemodinámica y monitoreo de perfil de tensión arterial.',
      workRestrictions: 'Evitar actividades laborales extenuantes, conducción de maquinaria pesada y estrés físico/emocional.',
      verificationHash: 'VFY-LIC-99321-K82D'
    }
  });

  // 7. Create Medical Report (Informe / Parte)
  const report1 = await prisma.medicalReport.create({
    data: {
      medicalRecordId: record1.id,
      doctorId: doc1.id,
      patientId: pat1.id,
      reportCode: 'INF-2026-00318',
      title: 'Informe de Evaluación Cardiovascular Integral',
      clinicalSummary: 'Paciente masculino de 38 años evaluado en consulta especializada de Cardiología ambulatoria para estratificación de riesgo cardiovascular.',
      diagnosticDetails: 'Se constata tensión arterial en consultorio de 138/88 mmHg. Electrocardiograma basal en ritmo sinusal, eje eléctrico a 60°, sin alteraciones de la repolarización ventricular ni signos de hipertrofia ventricular izquierda.',
      proceduresDone: 'Electrocardiograma de 12 derivaciones en reposo, medición seriada de tensión arterial, cálculo de SCORE de riesgo cardiovascular global.',
      prognosis: 'Favorable con adherencia al plan farmacológico y cambios higiénico-dietéticos.',
      recommendations: 'Control en 6 semanas con resultados de laboratorio solicitados y registro MAPA (Monitoreo Ambulatorio de Presión Arterial).',
      verificationHash: 'VFY-INF-66442-P301'
    }
  });

  // 8. Create Medical Studies & Images (RX / Tomography)
  await prisma.medicalStudy.create({
    data: {
      patientId: pat1.id,
      doctorId: doc1.id,
      title: 'Radiografía de Tórax PA y Lateral',
      studyType: StudyType.XRAY,
      studyDate: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000),
      facilityName: 'Centro Radiológico Metropolitano',
      fileUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200',
      thumbnailUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=300',
      fileName: 'RX_Torax_GomezCarlos_202611.jpg',
      fileSize: 4280192,
      mimeType: 'image/jpeg',
      dicomMetadata: {
        seriesInstanceUID: '1.2.840.113619.2.55.3.60468842',
        modality: 'CR',
        sliceThickness: 'N/A',
        patientOrientation: 'PA',
        kvp: 120,
        windowWidth: 2048,
        windowCenter: 1024
      },
      radiologistNotes: 'Índice cardiotorácico dentro de límites normales. Senos costofrénicos libres. Trama vascular pulmonar conservada.'
    }
  });

  await prisma.medicalStudy.create({
    data: {
      patientId: pat1.id,
      doctorId: doc2.id,
      title: 'Resonancia Magnética Nuclear de Rodilla Derecha',
      studyType: StudyType.MRI,
      studyDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      facilityName: 'Instituto de Diagnóstico por Imágenes San Lucas',
      fileUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200',
      thumbnailUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=300',
      fileName: 'RMN_RodillaDer_GomezCarlos_202611.jpg',
      fileSize: 8493012,
      mimeType: 'image/jpeg',
      dicomMetadata: {
        seriesInstanceUID: '1.2.840.113619.2.55.3.89120412',
        modality: 'MR',
        sequence: 'T2 FSE FatSat',
        sliceThickness: '3.0mm',
        patientOrientation: 'SAGITTAL',
        windowWidth: 1400,
        windowCenter: 650
      },
      radiologistNotes: 'Hiperseñal lineal oblicua en cuerno posterior de menisco interno compatible con lesión fibrilar grado II. Ligamentos cruzados y colaterales intactos.'
    }
  });

  // 9. Create Invoices
  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-00812',
      patientId: pat1.id,
      doctorId: doc1.id,
      appointmentId: appointment1.id,
      subtotal: 75.00,
      tax: 0.00,
      totalAmount: 75.00,
      currency: 'USD',
      status: PaymentStatus.COMPLETED,
      paymentMethod: PaymentMethod.CARD,
      transactionId: 'TXN-STRIPE-99410384',
      concept: 'Consulta Médica Especializada de Cardiología'
    }
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-00813',
      patientId: pat2.id,
      doctorId: doc1.id,
      appointmentId: appointment2.id,
      subtotal: 75.00,
      tax: 0.00,
      totalAmount: 75.00,
      currency: 'USD',
      status: PaymentStatus.PENDING,
      concept: 'Teleconsulta Médica Especializada'
    }
  });

  console.log('✅ EHR Database seeding finished successfully.');
  console.log('Credentials:');
  console.log(' - Doctor: doctor.martinez@mediconnect.com / Password123!');
  console.log(' - Patient: carlos.gomez@gmail.com / Password123!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
