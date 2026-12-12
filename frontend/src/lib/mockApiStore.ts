// In-memory & stateless token store for Next.js App Router fallback on Vercel

export interface MockUserRecord {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'DOCTOR' | 'PATIENT' | 'RECEPTIONIST';
  avatarUrl: string;
  isActive: boolean;
  doctorId?: string;
  patientId?: string;
  doctorProfile: any;
  patientProfile: any;
}

const g = globalThis as unknown as { __medicoStore?: ReturnType<typeof createInitialStore> };

function createInitialStore() {
  const now = new Date();

  const users: MockUserRecord[] = [
    {
      id: 'user-doc-1',
      email: 'doctor.martinez@mediconnect.com',
      password: 'Password123!',
      firstName: 'Dra. Elena',
      lastName: 'Martínez Sola',
      role: 'DOCTOR',
      avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300',
      isActive: true,
      doctorId: 'doc-1',
      doctorProfile: {
        id: 'doc-1',
        userId: 'user-doc-1',
        licenseNumber: 'MP-84920-CM',
        specialty: 'Cardiología y Medicina Interna',
        phone: '+54 11 4982-9901',
        bio: 'Especialista en prevención cardiovascular y ecocardiografía Doppler.',
        consultationFee: 75.0,
        signatureUrl: '/signatures/doctor-martinez.png',
        stampUrl: '/stamps/doctor-martinez.png',
        digitalSealHash: 'SHA256:7e88a09b3fc019e09d1fa830e3bb4',
      },
      patientProfile: null,
    },
    {
      id: 'user-doc-2',
      email: 'doctor.vargas@mediconnect.com',
      password: 'Password123!',
      firstName: 'Dr. Alejandro',
      lastName: 'Vargas Mendoza',
      role: 'DOCTOR',
      avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
      isActive: true,
      doctorId: 'doc-2',
      doctorProfile: {
        id: 'doc-2',
        userId: 'user-doc-2',
        licenseNumber: 'MP-91044-TR',
        specialty: 'Traumatología y Ortopedia',
        phone: '+54 11 5120-4321',
        bio: 'Cirujano ortopédico experto en patología de rodilla y medicina deportiva.',
        consultationFee: 80.0,
        signatureUrl: '/signatures/doctor-vargas.png',
        stampUrl: '/stamps/doctor-vargas.png',
        digitalSealHash: 'SHA256:4d70f901ab98f120e3dc9090a12e',
      },
      patientProfile: null,
    },
    {
      id: 'user-doc-3',
      email: 'jesus.ovalles@medicoaldia.com',
      password: 'Password123!',
      firstName: 'Jesús',
      lastName: 'Ovalles',
      role: 'DOCTOR',
      avatarUrl: '',
      isActive: true,
      doctorId: 'doc-3',
      doctorProfile: {
        id: 'doc-3',
        userId: 'user-doc-3',
        licenseNumber: 'MP-78210-JO',
        specialty: 'Médico Especialista',
        phone: '+54 11 5566-7788',
        bio: 'Médico especialista en atención integral, telemedicina y control de pacientes.',
        consultationFee: 80.0,
        signatureUrl: '/signatures/doctor-ovalles.png',
        stampUrl: '/stamps/doctor-ovalles.png',
        digitalSealHash: 'SHA256:8899fa00bc1928ef9021',
      },
      patientProfile: null,
    },
    {
      id: 'user-doc-3-alias',
      email: 'doctor.ovalles@mediconnect.com',
      password: 'Password123!',
      firstName: 'Jesús',
      lastName: 'Ovalles',
      role: 'DOCTOR',
      avatarUrl: '',
      isActive: true,
      doctorId: 'doc-3',
      doctorProfile: {
        id: 'doc-3',
        userId: 'user-doc-3',
        licenseNumber: 'MP-78210-JO',
        specialty: 'Médico Especialista',
        phone: '+54 11 5566-7788',
        bio: 'Médico especialista en atención integral, telemedicina y control de pacientes.',
        consultationFee: 80.0,
        signatureUrl: '/signatures/doctor-ovalles.png',
        stampUrl: '/stamps/doctor-ovalles.png',
        digitalSealHash: 'SHA256:8899fa00bc1928ef9021',
      },
      patientProfile: null,
    },
    {
      id: 'user-admin-1',
      email: 'admin@medicoaldia.com',
      password: 'Password123!',
      firstName: 'Super',
      lastName: 'Administrador',
      role: 'ADMIN',
      avatarUrl: '',
      isActive: true,
      doctorProfile: null,
      patientProfile: null,
    },
    {
      id: 'user-pat-1',
      email: 'carlos.gomez@gmail.com',
      password: 'Password123!',
      firstName: 'Carlos',
      lastName: 'Gómez Herrera',
      role: 'PATIENT',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
      isActive: true,
      patientId: 'pat-1',
      doctorProfile: null,
      patientProfile: {
        id: 'pat-1',
        userId: 'user-pat-1',
        identificationNumber: '34.890.120',
        dateOfBirth: '1988-06-14T00:00:00.000Z',
        gender: 'Masculino',
        bloodType: 'O+',
        phone: '+54 11 6789-0123',
        emergencyContact: 'Mariana Herrera (Madre)',
        emergencyPhone: '+54 11 4455-6677',
        address: 'Av. Santa Fe 3420, 4B, CABA',
        allergies: 'Penicilina, Sulfamidas',
        chronicConditions: 'Hipertensión Arterial Grado I',
        currentMedications: 'Losartán 50mg cada 24hs',
      },
    },
    {
      id: 'user-pat-2',
      email: 'sofia.rodriguez@gmail.com',
      password: 'Password123!',
      firstName: 'Sofía',
      lastName: 'Rodríguez Paz',
      role: 'PATIENT',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
      isActive: true,
      patientId: 'pat-2',
      doctorProfile: null,
      patientProfile: {
        id: 'pat-2',
        userId: 'user-pat-2',
        identificationNumber: '40.231.554',
        dateOfBirth: '1997-03-22T00:00:00.000Z',
        gender: 'Femenino',
        bloodType: 'A+',
        phone: '+54 11 3322-1100',
        emergencyContact: 'Lucas Paz (Hermano)',
        emergencyPhone: '+54 11 9988-7766',
        address: 'Calle Juramento 1850, Belgrano, CABA',
        allergies: 'Ninguna conocida',
        chronicConditions: 'Asma bronquial leve intermitente',
        currentMedications: 'Salbutamol aerosol según necesidad',
      },
    },
  ];

  const patients: any[] = [
    {
      ...users[5].patientProfile,
      medicalCenter: 'Hospital Universitario San Lucas',
      consultorioRoom: 'Consultorio 204',
      treatmentStatus: 'ACTIVE',
      treatmentNotes: 'En tratamiento antihipertensivo con Losartán 50mg.',
      user: {
        id: users[5].id,
        firstName: users[5].firstName,
        lastName: users[5].lastName,
        email: users[5].email,
        avatarUrl: users[5].avatarUrl,
      },
      _count: { appointments: 2, medicalRecords: 1, studies: 1 },
    },
    {
      ...users[6].patientProfile,
      medicalCenter: 'Consultorio Privado Dr. Ovalles',
      consultorioRoom: 'Gabinete 1',
      treatmentStatus: 'CONTROL',
      treatmentNotes: 'En control periódico por asma intermitente.',
      user: {
        id: users[6].id,
        firstName: users[6].firstName,
        lastName: users[6].lastName,
        email: users[6].email,
        avatarUrl: users[6].avatarUrl,
      },
      _count: { appointments: 1, medicalRecords: 0, studies: 1 },
    },
    {
      id: 'pat-3',
      userId: 'user-pat-3',
      identificationNumber: '28.450.912',
      dateOfBirth: '1979-11-04T00:00:00.000Z',
      gender: 'Masculino',
      bloodType: 'B+',
      phone: '+54 11 4455-8899',
      emergencyContact: 'Clara Silva (Esposa)',
      emergencyPhone: '+54 11 4455-8800',
      address: 'Av. Corrientes 4500, CABA',
      allergies: 'Dipirona',
      chronicConditions: 'Diabetes Tipo II, Dislipidemia',
      currentMedications: 'Metformina 850mg c/12h',
      medicalCenter: 'Hospital Universitario San Lucas',
      consultorioRoom: 'Consultorio 102',
      treatmentStatus: 'ACTIVE',
      treatmentNotes: 'Monitoreo de glucemia capilar y plan nutricional.',
      user: { id: 'user-pat-3', firstName: 'Roberto', lastName: 'Méndez Silva', email: 'roberto.mendez@gmail.com', avatarUrl: '' },
      _count: { appointments: 3, medicalRecords: 2, studies: 1 },
    },
    {
      id: 'pat-4',
      userId: 'user-pat-4',
      identificationNumber: '37.892.100',
      dateOfBirth: '1993-04-18T00:00:00.000Z',
      gender: 'Femenino',
      bloodType: 'O-',
      phone: '+54 11 6122-3344',
      emergencyContact: 'Patricia Castro (Madre)',
      emergencyPhone: '+54 11 6122-3300',
      address: 'Calle Honduras 5200, Palermo',
      allergies: 'Ninguna conocida (NKDA)',
      chronicConditions: 'Hipotiroidismo',
      currentMedications: 'Levotiroxina 75mcg en ayunas',
      medicalCenter: 'Centro Médico Santa Fe',
      consultorioRoom: 'Box 4',
      treatmentStatus: 'CHECKUP',
      treatmentNotes: 'Pendiente perfil tiroideo de control (TSH, T4L).',
      user: { id: 'user-pat-4', firstName: 'Mariana', lastName: 'Morales Castro', email: 'mariana.morales@gmail.com', avatarUrl: '' },
      _count: { appointments: 1, medicalRecords: 1, studies: 2 },
    },
    {
      id: 'pat-5',
      userId: 'user-pat-5',
      identificationNumber: '32.109.845',
      dateOfBirth: '1985-09-12T00:00:00.000Z',
      gender: 'Masculino',
      bloodType: 'A-',
      phone: '+54 11 5011-9988',
      emergencyContact: 'Carla Vega (Hermana)',
      emergencyPhone: '+54 11 5011-9900',
      address: 'Av. Libertador 2400, Olivos',
      allergies: 'Aspirina, AINEs',
      chronicConditions: 'Gastritis erosiva crónica',
      currentMedications: 'Esomeprazol 40mg/día',
      medicalCenter: 'Clínica Sanitas del Valle',
      consultorioRoom: 'Pabellón A - Piso 2',
      treatmentStatus: 'COMPLETED',
      treatmentNotes: 'Tratamiento erradicador H. Pylori finalizado exitosamente.',
      user: { id: 'user-pat-5', firstName: 'Fernando', lastName: 'Castillo Vega', email: 'fernando.castillo@gmail.com', avatarUrl: '' },
      _count: { appointments: 2, medicalRecords: 3, studies: 0 },
    },
    {
      id: 'pat-6',
      userId: 'user-pat-6',
      identificationNumber: '42.330.119',
      dateOfBirth: '2000-01-25T00:00:00.000Z',
      gender: 'Femenino',
      bloodType: 'O+',
      phone: '+54 11 7788-9900',
      emergencyContact: 'Martín Fernández (Padre)',
      emergencyPhone: '+54 11 7788-9911',
      address: 'Av. Cabildo 1800, Belgrano',
      allergies: 'Ninguna conocida',
      chronicConditions: 'Rinitis alérgica estacional',
      currentMedications: 'Cetirizina 10mg nocturna',
      medicalCenter: 'Consultorio Privado Dr. Ovalles',
      consultorioRoom: 'Gabinete 2',
      treatmentStatus: 'CONTROL',
      treatmentNotes: 'Control semestral de inmunoterapia.',
      user: { id: 'user-pat-6', firstName: 'Lucía', lastName: 'Fernández', email: 'lucia.fernandez@gmail.com', avatarUrl: '' },
      _count: { appointments: 1, medicalRecords: 1, studies: 0 },
    },
  ];

  const appointments: any[] = [
    {
      id: 'app-1',
      doctorId: 'doc-1',
      patientId: 'pat-1',
      dateTime: new Date(now.getTime() + 1000 * 60 * 60 * 2).toISOString(),
      durationMinutes: 30,
      status: 'CONFIRMED',
      type: 'IN_PERSON',
      reason: 'Control periódico de presión arterial y ajuste de medicación',
      notes: 'Trae registro de presión ambulatoria',
      doctor: { id: 'doc-1', specialty: 'Cardiología y Medicina Interna', user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' } },
      patient: { id: 'pat-1', identificationNumber: '34.890.120', user: { firstName: 'Carlos', lastName: 'Gómez Herrera' } },
    },
    {
      id: 'app-2',
      doctorId: 'doc-1',
      patientId: 'pat-2',
      dateTime: new Date(now.getTime() + 1000 * 60 * 60 * 4).toISOString(),
      durationMinutes: 30,
      status: 'CONFIRMED',
      type: 'TELEMEDICINE',
      reason: 'Evaluación de fatiga y taquicardia post-ejercicio',
      meetingUrl: 'https://meet.jit.si/mediconnect-doc-martinez-pat-rodriguez',
      doctor: { id: 'doc-1', specialty: 'Cardiología y Medicina Interna', user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' } },
      patient: { id: 'pat-2', identificationNumber: '40.231.554', user: { firstName: 'Sofía', lastName: 'Rodríguez Paz' } },
    },
    {
      id: 'app-3',
      doctorId: 'doc-2',
      patientId: 'pat-1',
      dateTime: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
      durationMinutes: 30,
      status: 'COMPLETED',
      type: 'IN_PERSON',
      reason: 'Evaluación de menisco interno rodilla derecha',
      doctor: { id: 'doc-2', specialty: 'Traumatología y Ortopedia', user: { firstName: 'Dr. Alejandro', lastName: 'Vargas Mendoza' } },
      patient: { id: 'pat-1', identificationNumber: '34.890.120', user: { firstName: 'Carlos', lastName: 'Gómez Herrera' } },
    },
    {
      id: 'app-4',
      doctorId: 'doc-3',
      patientId: 'pat-6',
      dateTime: new Date(now.getTime() + 1000 * 60 * 60 * 3).toISOString(),
      durationMinutes: 30,
      status: 'CONFIRMED',
      type: 'IN_PERSON',
      reason: 'Control integral de paciente y revisión terapéutica',
      doctor: { id: 'doc-3', specialty: 'Médico Especialista', user: { firstName: 'Dr. Jesús', lastName: 'Ovalles' } },
      patient: { id: 'pat-6', identificationNumber: '42.330.119', user: { firstName: 'Lucía', lastName: 'Fernández' } },
    },
  ];

  const medicalRecords: any[] = [
    {
      id: 'rec-1',
      appointmentId: 'app-3',
      doctorId: 'doc-1',
      patientId: 'pat-1',
      consultationDate: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      chiefComplaint: 'Refiere cefalea occipital matutina ocasional y cifras tensionales limítrofes.',
      anamnesis: 'Paciente de 38 años de edad con antecedentes de HTA en tratamiento con Losartán 50mg/día.',
      physicalExam: 'Buen estado general, orientado. R1-R2 rítmicos normofonéticos sin soplos.',
      vitalSigns: {
        bloodPressure: '138/88',
        heartRate: 74,
        temperature: 36.6,
        respiratoryRate: 16,
        weight: 82.5,
        height: 1.78,
        bmi: 26.04,
        oxygenSaturation: 98,
      },
      diagnosis: 'Hipertensión esencial grado 1 subóptimamente controlada.',
      diagnosisCodeICD: 'I10',
      treatmentPlan: 'Se ajusta terapia antihipertensiva. Se solicita perfil lipídico y ecocardiograma.',
      evolutionNotes: 'Evolución favorable, sin signos de falla de órgano blanco.',
      doctor: { user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' }, specialty: 'Cardiología y Medicina Interna', licenseNumber: 'MP-84920-CM' },
      prescriptions: [
        {
          id: 'presc-1',
          code: 'REC-2026-00491',
          validUntil: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30).toISOString(),
          items: [
            {
              medicationName: 'Losartán Potásico + Hidroclorotiazida',
              dosage: '50mg / 12.5mg',
              frequency: 'Cada 24 horas',
              duration: '30 días',
              instructions: 'Tomar por la mañana en ayunas',
            },
          ],
        },
      ],
    },
  ];

  const prescriptions: any[] = [
    {
      id: 'presc-1',
      medicalRecordId: 'rec-1',
      doctorId: 'doc-1',
      patientId: 'pat-1',
      code: 'REC-2026-00491',
      validUntil: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30).toISOString(),
      verificationHash: 'VFY-REC-78912-A9F4',
      generalNotes: 'Tomar la medicación siempre por la mañana con abundante agua.',
      items: [
        {
          medicationName: 'Losartán Potásico + Hidroclorotiazida',
          dosage: '50mg / 12.5mg',
          frequency: 'Cada 24 horas',
          duration: '30 días',
          instructions: 'Tomar 1 comprimido por la mañana en ayunas.',
        },
        {
          medicationName: 'Atorvastatina Cálcica',
          dosage: '10mg',
          frequency: 'Cada 24 horas',
          duration: '60 días',
          instructions: 'Tomar 1 comprimido por la noche antes de dormir.',
        },
      ],
      doctor: {
        user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' },
        specialty: 'Cardiología y Medicina Interna',
        licenseNumber: 'MP-84920-CM',
        phone: '+54 11 4982-9901',
        digitalSealHash: 'SHA256:7e88a09b3fc019e09d1fa830e3bb4',
      },
      patient: {
        user: { firstName: 'Carlos', lastName: 'Gómez Herrera' },
        identificationNumber: '34.890.120',
        bloodType: 'O+',
      },
      createdAt: now.toISOString(),
    },
  ];

  const rests: any[] = [
    {
      id: 'rest-1',
      doctorId: 'doc-1',
      patientId: 'pat-1',
      certificateCode: 'LIC-2026-10248',
      startDate: now.toISOString().slice(0, 10),
      endDate: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 2).toISOString().slice(0, 10),
      daysCount: 3,
      diagnosis: 'Síndrome febril agudo y faringoamigdalitis purulenta',
      diagnosisCodeICD: 'J02.9',
      medicalReason: 'Reposo absoluto domiciliario para recuperación y aislamiento preventivo.',
      workRestrictions: 'Abstenerse de actividades laborales y esfuerzo físico durante el período indicado.',
      verificationHash: 'VFY-LIC-99310-B4E2',
      doctorName: 'Dra. Elena Martínez Sola',
      specialty: 'Cardiología y Medicina Interna',
      licenseNumber: 'MP-84920-CM',
      patientName: 'Carlos Gómez Herrera',
      patientDocId: '34.890.120',
    },
  ];

  const reports: any[] = [
    {
      id: 'rep-1',
      doctorId: 'doc-1',
      patientId: 'pat-1',
      reportCode: 'INF-2026-44109',
      title: 'Informe Médico de Evaluación Cardiovascular',
      clinicalSummary: 'Paciente evaluado por consultorio externo con antecedentes de HTA.',
      diagnosticDetails: 'Ecocardiograma transtorácico con función sistólica biventricular conservada (FEy 62%).',
      proceduresDone: 'Ecocardiografía Doppler Color Transtorácica, Electrocardiograma basal.',
      prognosis: 'Favorable con adherencia al tratamiento farmacológico.',
      recommendations: 'Continuar con Losartán 50mg/día. Reducción en ingesta de sodio. Control ambulatorio en 3 meses.',
      verificationHash: 'VFY-INF-55120-C8D1',
      doctorName: 'Dra. Elena Martínez Sola',
      specialty: 'Cardiología y Medicina Interna',
      licenseNumber: 'MP-84920-CM',
      patientName: 'Carlos Gómez Herrera',
      patientDocId: '34.890.120',
    },
  ];

  const studies: any[] = [
    {
      id: 'study-1',
      patientId: 'pat-1',
      doctorId: 'doc-1',
      title: 'Radiografía de Tórax PA y Lateral',
      studyType: 'XRAY',
      studyDate: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 7).toISOString(),
      facilityName: 'Centro Radiológico Metropolitano',
      fileUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200',
      thumbnailUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=300',
      fileName: 'RX_Torax_GomezCarlos_202611.jpg',
      fileSize: 4280192,
      mimeType: 'image/jpeg',
      dicomMetadata: { seriesInstanceUID: '1.2.840.113619.2.55.3.60468842', modality: 'CR', sliceThickness: 'N/A', patientOrientation: 'PA', kvp: 120 },
      radiologistNotes: 'Índice cardiotorácico dentro de límites normales. Senos costofrénicos libres.',
      createdAt: now.toISOString(),
    },
  ];

  const invoices: any[] = [
    {
      id: 'inv-1',
      invoiceNumber: 'INV-2026-00812',
      patientId: 'pat-1',
      doctorId: 'doc-1',
      appointmentId: 'app-1',
      subtotal: 75.0,
      tax: 0.0,
      totalAmount: 75.0,
      currency: 'USD',
      status: 'COMPLETED',
      paymentMethod: 'CARD',
      transactionId: 'TXN-STRIPE-99410384',
      concept: 'Consulta Médica Especializada de Cardiología',
      patient: { user: { firstName: 'Carlos', lastName: 'Gómez Herrera' } },
      doctor: { user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' } },
      createdAt: now.toISOString(),
    },
    {
      id: 'inv-2',
      invoiceNumber: 'INV-2026-00813',
      patientId: 'pat-2',
      doctorId: 'doc-1',
      appointmentId: 'app-2',
      subtotal: 75.0,
      tax: 0.0,
      totalAmount: 75.0,
      currency: 'USD',
      status: 'PENDING',
      concept: 'Teleconsulta Médica Especializada',
      patient: { user: { firstName: 'Sofía', lastName: 'Rodríguez Paz' } },
      doctor: { user: { firstName: 'Dra. Elena', lastName: 'Martínez Sola' } },
      createdAt: now.toISOString(),
    },
  ];

  const surgeries: any[] = [
    {
      id: 'surg-1',
      patientId: 'pat-1',
      patientName: 'Carlos Gómez Herrera',
      identificationNumber: '34.890.120',
      doctorId: 'doc-2',
      doctorName: 'Dr. Alejandro Vargas Mendoza',
      procedureName: 'Artroscopia Terapéutica de Rodilla Derecha',
      operatingRoom: 'Quirófano 2 - Cirugía Traumatológica',
      dateTime: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 3).toISOString(),
      durationEstimatedMinutes: 90,
      anesthesiaType: 'Raquídea + Sedación',
      status: 'PROGRAMADA',
      preOpInstructions: 'Ayuno absoluto de 8 horas. Presentar coagulograma y riesgo quirúrgico cardiológico.',
      surgicalNotes: 'Reconstrucción meniscal interna por microincisión.',
    },
    {
      id: 'surg-2',
      patientId: 'pat-2',
      patientName: 'Sofía Rodríguez Paz',
      identificationNumber: '40.231.554',
      doctorId: 'doc-1',
      doctorName: 'Dra. Elena Martínez Sola',
      procedureName: 'Cateterismo Cardíaco Diagnóstico',
      operatingRoom: 'Sala de Hemodinamia Central',
      dateTime: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 5).toISOString(),
      durationEstimatedMinutes: 60,
      anesthesiaType: 'Local con Sedación Asistida',
      status: 'PROGRAMADA',
      preOpInstructions: 'Suspender antiagregantes 48hs previas.',
      surgicalNotes: 'Coronariografía con abordaje radial derecho.',
    },
  ];

  const adminDoctors: any[] = [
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
      name: 'Dr. Jesús Ovalles',
      specialty: 'Médico Especialista',
      licenseNumber: 'MP-78210-JO',
      email: 'jesus.ovalles@medicoaldia.com',
      phone: '+54 11 5566-7788',
      avatarUrl: '',
      plan: 'CLINIC',
      monthlyFee: 150,
      status: 'ACTIVE',
      licenseExpiry: '2027-12-31',
      patientsCount: 41,
      consultationsCount: 63,
      prescriptionsCount: 47,
      lastActive: 'Activo ahora',
      biometricActive: true,
    },
  ];

  return { users, patients, appointments, medicalRecords, prescriptions, rests, reports, studies, invoices, surgeries, adminDoctors };
}

export function getStore() {
  if (!g.__medicoStore) {
    g.__medicoStore = createInitialStore();
  }
  return g.__medicoStore;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  doctorId?: string;
  patientId?: string;
}

export function createStatelessToken(payload: TokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `medico.${body}.v1`;
}

export function decodeStatelessToken(authHeader: string | null): TokenPayload | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const json = Buffer.from(parts[1], 'base64url').toString('utf8');
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}
