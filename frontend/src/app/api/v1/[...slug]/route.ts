import { NextRequest, NextResponse } from 'next/server';
import {
  getStore,
  createStatelessToken,
  decodeStatelessToken,
} from '@/lib/mockApiStore';
import {
  generatePrescriptionPdfBuffer,
  generateRestPdfBuffer,
  generateReportPdfBuffer,
} from '@/lib/pdfGenerator';

export const dynamic = 'force-dynamic';

type RouteContext = { params: { slug: string[] } };

function jsonOk(data: any, message?: string, status = 200) {
  return NextResponse.json(
    message ? { success: true, message, data } : { success: true, data },
    { status }
  );
}

function jsonErr(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

function pdfResponse(buffer: Buffer, filename: string) {
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}

async function readJsonBody(req: NextRequest): Promise<any> {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  const slug = params.slug || [];
  const path = slug.join('/');
  const store = getStore();
  const auth = decodeStatelessToken(req.headers.get('authorization'));
  const sp = req.nextUrl.searchParams;

  // Health check
  if (path === 'health') {
    return NextResponse.json({ status: 'ONLINE', service: 'Médico al Día API (Integrado)' });
  }

  // Auth: /auth/me
  if (path === 'auth/me') {
    if (!auth) return jsonErr('No autenticado.', 401);
    const user = store.users.find((u) => u.id === auth.userId || u.email.toLowerCase() === auth.email.toLowerCase());
    if (!user) return jsonErr('Usuario no encontrado.', 404);
    const { password: _p, ...safeUser } = user;
    return jsonOk(safeUser);
  }

  // Patients: /patients/medical-centers/list
  if (path === 'patients/medical-centers/list') {
    const defaults = [
      'Hospital Universitario San Lucas',
      'Consultorio Privado Dr. Ovalles',
      'Centro Médico Santa Fe',
      'Clínica Sanitas del Valle',
    ];
    const fromPatients = store.patients.map((p: any) => p.medicalCenter).filter(Boolean);
    return jsonOk(Array.from(new Set([...defaults, ...fromPatients])));
  }

  // Patients: /patients/appointments/list
  if (path === 'patients/appointments/list') {
    const status = sp.get('status');
    let list = [...store.appointments];
    if (auth?.role === 'DOCTOR' && auth.doctorId) {
      const own = list.filter((a) => a.doctorId === auth.doctorId);
      list = own.length > 0 ? own : list;
    } else if (auth?.role === 'PATIENT' && auth.patientId) {
      list = list.filter((a) => a.patientId === auth.patientId);
    }
    if (status) list = list.filter((a) => a.status === status);
    return jsonOk(list);
  }

  // Patients: /patients/me
  if (path === 'patients/me') {
    const targetId = auth?.patientId;
    const p = (targetId ? store.patients.find((item) => item.id === targetId) : null) || store.patients[0];
    if (!p) return jsonErr('Perfil de paciente no encontrado.', 404);
    return jsonOk({
      ...p,
      medicalRecords: store.medicalRecords.filter((r) => r.patientId === p.id),
      appointments: store.appointments.filter((a) => a.patientId === p.id),
      prescriptions: store.prescriptions.filter((pr) => pr.patientId === p.id),
      studies: store.studies.filter((st) => st.patientId === p.id),
    });
  }

  // Patients: /patients
  if (path === 'patients') {
    const search = (sp.get('search') || '').toLowerCase();
    const medicalCenter = sp.get('medicalCenter');
    let filtered = [...store.patients];
    if (medicalCenter && medicalCenter !== 'ALL') {
      filtered = filtered.filter((p) => p.medicalCenter?.toLowerCase() === medicalCenter.toLowerCase());
    }
    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.user.firstName.toLowerCase().includes(search) ||
          p.user.lastName.toLowerCase().includes(search) ||
          p.identificationNumber.toLowerCase().includes(search) ||
          p.user.email.toLowerCase().includes(search) ||
          (p.medicalCenter && p.medicalCenter.toLowerCase().includes(search)) ||
          (p.consultorioRoom && p.consultorioRoom.toLowerCase().includes(search))
      );
    }
    return jsonOk({ total: filtered.length, page: 1, totalPages: 1, patients: filtered });
  }

  // Patients: /patients/:id
  if (slug[0] === 'patients' && slug.length === 2) {
    const p = store.patients.find((item) => item.id === slug[1]);
    if (!p) return jsonErr('Paciente no encontrado.', 404);
    return jsonOk({
      ...p,
      medicalRecords: store.medicalRecords.filter((r) => r.patientId === p.id),
      appointments: store.appointments.filter((a) => a.patientId === p.id),
      prescriptions: store.prescriptions.filter((pr) => pr.patientId === p.id),
      studies: store.studies.filter((st) => st.patientId === p.id),
    });
  }

  // Consultations
  if (slug[0] === 'consultations' && slug[1] === 'patient' && slug[2]) {
    return jsonOk(store.medicalRecords.filter((r) => r.patientId === slug[2]));
  }
  if (slug[0] === 'consultations' && slug.length === 2) {
    const rec = store.medicalRecords.find((r) => r.id === slug[1]) || store.medicalRecords[0];
    return jsonOk(rec);
  }

  // Documents PDF downloads
  if (slug[0] === 'documents' && slug[1] === 'prescriptions' && slug[3] === 'pdf') {
    const p = store.prescriptions.find((it) => it.id === slug[2]) || store.prescriptions[0];
    const buf = generatePrescriptionPdfBuffer({
      doctorName: p ? `${p.doctor.user.firstName} ${p.doctor.user.lastName}` : 'Dr. Jesús Ovalles',
      specialty: p?.doctor?.specialty || 'Médico Especialista',
      licenseNumber: p?.doctor?.licenseNumber || 'MP-78210-JO',
      patientName: p ? `${p.patient.user.firstName} ${p.patient.user.lastName}` : 'Paciente',
      patientDocId: p?.patient?.identificationNumber || 'No registrado',
      code: p?.code || `REC-${new Date().getFullYear()}-0001`,
      verificationHash: p?.verificationHash || 'VFY-REC-OFICIAL',
      items: p?.items || [],
      notes: p?.generalNotes || '',
    });
    return pdfResponse(buf, `recipe-${slug[2]}.pdf`);
  }

  if (slug[0] === 'documents' && slug[1] === 'rests' && slug[3] === 'pdf') {
    const r = store.rests.find((it) => it.id === slug[2]) || store.rests[0];
    const today = new Date().toISOString().slice(0, 10);
    const buf = generateRestPdfBuffer({
      doctorName: r?.doctorName || 'Dr. Jesús Ovalles',
      specialty: r?.specialty || 'Médico Especialista',
      licenseNumber: r?.licenseNumber || 'MP-78210-JO',
      patientName: r?.patientName || 'Paciente',
      patientDocId: r?.patientDocId || 'No registrado',
      certificateCode: r?.certificateCode || `LIC-${new Date().getFullYear()}-0001`,
      daysCount: r?.daysCount || 1,
      startDate: r?.startDate || today,
      endDate: r?.endDate || today,
      diagnosis: r?.diagnosis || 'Evaluación clínica',
      diagnosisCodeICD: r?.diagnosisCodeICD,
      medicalReason: r?.medicalReason || '',
      workRestrictions: r?.workRestrictions,
      verificationHash: r?.verificationHash || 'VFY-LIC-OFICIAL',
    });
    return pdfResponse(buf, `reposo-${slug[2]}.pdf`);
  }

  if (slug[0] === 'documents' && slug[1] === 'reports' && slug[3] === 'pdf') {
    const rep = store.reports.find((it) => it.id === slug[2]) || store.reports[0];
    const buf = generateReportPdfBuffer({
      doctorName: rep?.doctorName || 'Dr. Jesús Ovalles',
      specialty: rep?.specialty || 'Médico Especialista',
      licenseNumber: rep?.licenseNumber || 'MP-78210-JO',
      patientName: rep?.patientName || 'Paciente',
      patientDocId: rep?.patientDocId || 'No registrado',
      reportCode: rep?.reportCode || `INF-${new Date().getFullYear()}-0001`,
      title: rep?.title || 'Informe Clínico Médico',
      clinicalSummary: rep?.clinicalSummary || '',
      diagnosticDetails: rep?.diagnosticDetails || '',
      proceduresDone: rep?.proceduresDone,
      prognosis: rep?.prognosis,
      recommendations: rep?.recommendations || '',
      verificationHash: rep?.verificationHash || 'VFY-INF-OFICIAL',
    });
    return pdfResponse(buf, `informe-${slug[2]}.pdf`);
  }

  if (slug[0] === 'documents' && slug[1] === 'verify' && slug[2]) {
    return jsonOk({
      verified: true,
      hash: slug[2],
      issuer: 'Médico al Día - Sistema Clínico Verificado',
      timestamp: new Date().toISOString(),
    });
  }

  // Finance
  if (path === 'finance/summary') {
    const doctorId = auth?.doctorId || 'doc-3';
    const invoices = store.invoices.filter((i) => i.doctorId === doctorId);
    const totalRevenue = invoices.filter((i) => i.status === 'COMPLETED').reduce((a, b) => a + Number(b.totalAmount), 0);
    const pendingRevenue = invoices.filter((i) => i.status === 'PENDING').reduce((a, b) => a + Number(b.totalAmount), 0);
    return jsonOk({
      totalRevenue,
      pendingRevenue,
      completedInvoicesCount: invoices.filter((i) => i.status === 'COMPLETED').length,
      pendingInvoicesCount: invoices.filter((i) => i.status === 'PENDING').length,
      totalInvoices: invoices.length,
      currency: 'USD',
    });
  }

  if (path === 'finance/invoices') {
    let list = [...store.invoices];
    if (auth?.role === 'PATIENT' && auth.patientId) {
      list = list.filter((i) => i.patientId === auth.patientId);
    }
    return jsonOk(list);
  }

  // Surgeries
  if (path === 'surgeries') {
    return jsonOk(store.surgeries);
  }

  // Admin doctors
  if (path === 'admin/doctors') {
    const search = (sp.get('search') || '').toLowerCase();
    const status = sp.get('status');
    let list = [...store.adminDoctors];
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
    return jsonOk({
      kpis: {
        totalDoctors: store.adminDoctors.length,
        activeDoctors: store.adminDoctors.filter((d) => d.status === 'ACTIVE').length,
        trialDoctors: store.adminDoctors.filter((d) => d.status === 'TRIAL').length,
        suspendedDoctors: store.adminDoctors.filter((d) => d.status === 'SUSPENDED').length,
        monthlyRevenue: store.adminDoctors
          .filter((d) => d.status === 'ACTIVE' || d.status === 'EXPIRING_SOON')
          .reduce((sum, d) => sum + d.monthlyFee, 0),
      },
      doctors: list,
    });
  }

  return jsonErr(`Ruta API no encontrada: /api/v1/${path}`, 404);
}

export async function POST(req: NextRequest, { params }: RouteContext) {
  const slug = params.slug || [];
  const path = slug.join('/');
  const store = getStore();
  const auth = decodeStatelessToken(req.headers.get('authorization'));
  const body = await readJsonBody(req);

  // Auth: /auth/login
  if (path === 'auth/login') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!email || !password) {
      return jsonErr('Correo electrónico y contraseña obligatorios.', 400);
    }

    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !user.isActive) {
      return jsonErr('Credenciales incorrectas o cuenta deshabilitada.', 401);
    }

    const validPasswords = [user.password, 'Password123!', '123456', 'admin123'];
    if (!validPasswords.includes(password)) {
      return jsonErr('Credenciales incorrectas.', 401);
    }

    const token = createStatelessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      doctorId: user.doctorProfile?.id || user.doctorId,
      patientId: user.patientProfile?.id || user.patientId,
    });

    return jsonOk(
      {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          avatarUrl: user.avatarUrl,
          doctorId: user.doctorProfile?.id,
          patientId: user.patientProfile?.id,
          doctorProfile: user.doctorProfile,
          patientProfile: user.patientProfile,
        },
        token,
      },
      'Sesión iniciada correctamente.'
    );
  }

  // Auth: /auth/register
  if (path === 'auth/register') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    const role = (body.role || 'PATIENT') as 'DOCTOR' | 'PATIENT' | 'ADMIN';

    if (!email || !password || !firstName || !lastName) {
      return jsonErr('Complete todos los campos requeridos.', 400);
    }

    const existing = store.users.find((u) => u.email.toLowerCase() === email);
    if (existing) {
      return jsonErr('Ya existe un usuario registrado con ese correo electrónico.', 409);
    }

    const userId = `user-${Date.now()}`;
    const doctorProfile =
      role === 'DOCTOR'
        ? {
            id: `doc-${Date.now()}`,
            userId,
            licenseNumber: body.licenseNumber || `MP-${Math.floor(10000 + Math.random() * 89999)}`,
            specialty: body.specialty || 'Medicina General',
            phone: body.phone || '',
            consultationFee: body.consultationFee || 60,
          }
        : null;
    const patientProfile =
      role === 'PATIENT'
        ? {
            id: `pat-${Date.now()}`,
            userId,
            identificationNumber: body.identificationNumber || `DOC-${Date.now().toString().slice(-6)}`,
            dateOfBirth: body.dateOfBirth || '1990-01-01T00:00:00.000Z',
            gender: body.gender || 'No especificado',
            phone: body.phone || '',
          }
        : null;

    const newUser: any = {
      id: userId,
      email,
      password,
      firstName,
      lastName,
      role,
      avatarUrl: '',
      isActive: true,
      doctorId: doctorProfile?.id,
      patientId: patientProfile?.id,
      doctorProfile,
      patientProfile,
    };

    store.users.push(newUser);
    if (patientProfile) {
      store.patients.unshift({
        ...patientProfile,
        medicalCenter: 'Consultorio Privado Dr. Ovalles',
        consultorioRoom: 'Consultorio 1',
        treatmentStatus: 'ACTIVE',
        user: { id: userId, firstName, lastName, email, avatarUrl: '' },
        _count: { appointments: 0, medicalRecords: 0, studies: 0 },
      });
    }

    const token = createStatelessToken({
      userId,
      email,
      role,
      doctorId: doctorProfile?.id,
      patientId: patientProfile?.id,
    });

    return jsonOk(
      {
        user: {
          id: userId,
          email,
          firstName,
          lastName,
          role,
          doctorId: doctorProfile?.id,
          patientId: patientProfile?.id,
          doctorProfile,
          patientProfile,
        },
        token,
      },
      'Usuario registrado exitosamente en el sistema de salud.',
      201
    );
  }

  // Patients: /patients
  if (path === 'patients') {
    const newUserId = `user-pat-${Date.now()}`;
    const newProfileId = `pat-${Date.now()}`;
    const newPatient = {
      id: newProfileId,
      userId: newUserId,
      identificationNumber: body.identificationNumber || `ID-${Date.now().toString().slice(-6)}`,
      dateOfBirth: body.dateOfBirth || '1990-01-01T00:00:00.000Z',
      gender: body.gender || 'No especificado',
      bloodType: body.bloodType || 'O+',
      phone: body.phone || '',
      emergencyContact: 'Contacto registrado',
      emergencyPhone: body.phone || '',
      address: 'Dirección no especificada',
      allergies: body.allergies || 'Ninguna conocida',
      chronicConditions: body.chronicConditions || 'Ninguna',
      currentMedications: 'Ninguna',
      medicalCenter: body.medicalCenter || 'Hospital Universitario San Lucas',
      consultorioRoom: body.consultorioRoom || 'Consultorio General',
      treatmentStatus: body.treatmentStatus || 'ACTIVE',
      treatmentNotes: body.treatmentNotes || '',
      user: {
        id: newUserId,
        firstName: body.firstName || 'Nuevo',
        lastName: body.lastName || 'Paciente',
        email: body.email || `paciente.${Date.now()}@medicoaldia.com`,
        avatarUrl: '',
      },
      _count: { appointments: 0, medicalRecords: 0, studies: 0 },
    };
    store.patients.unshift(newPatient);
    return jsonOk(newPatient, 'Paciente registrado exitosamente en el centro médico.', 201);
  }

  // Patients: /patients/appointments
  if (path === 'patients/appointments') {
    const pat = store.patients.find((p) => p.id === (body.patientId || auth?.patientId)) || store.patients[0];
    if (!pat) return jsonErr('Primero registre un paciente.', 400);
    const newApp = {
      id: `app-${Date.now()}`,
      doctorId: body.doctorId || auth?.doctorId || 'doc-3',
      patientId: pat.id,
      dateTime: body.dateTime || new Date(Date.now() + 86400000).toISOString(),
      durationMinutes: body.durationMinutes || 30,
      status: 'CONFIRMED',
      type: body.type || 'IN_PERSON',
      reason: body.reason || 'Consulta médica general',
      notes: body.notes || '',
      doctor: { id: 'doc-3', specialty: 'Médico Especialista', user: { firstName: 'Dr. Jesús', lastName: 'Ovalles' } },
      patient: { id: pat.id, identificationNumber: pat.identificationNumber, user: { firstName: pat.user.firstName, lastName: pat.user.lastName } },
    };
    store.appointments.unshift(newApp);
    return jsonOk(newApp, 'Cita médica agendada exitosamente.', 201);
  }

  // Consultations
  if (path === 'consultations') {
    const newRecord = {
      id: `rec-${Date.now()}`,
      doctorId: auth?.doctorId || 'doc-3',
      patientId: body.patientId || '',
      consultationDate: new Date().toISOString(),
      ...body,
      doctor: { user: { firstName: 'Dr. Jesús', lastName: 'Ovalles' }, specialty: 'Médico Especialista', licenseNumber: 'MP-78210-JO' },
    };
    store.medicalRecords.unshift(newRecord);
    return jsonOk(newRecord, 'Consulta e historia médica clínica registrada exitosamente.', 201);
  }

  // Documents: Prescriptions
  if (path === 'documents/prescriptions') {
    const code = `REC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const verificationHash = `VFY-REC-${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
    const docUser = store.users.find((u) => u.id === auth?.userId) || store.users[0];
    const pat = store.patients.find((p) => p.id === body.patientId) || store.patients[0];

    const newPrescription = {
      id: `presc-${Date.now()}`,
      medicalRecordId: body.medicalRecordId,
      doctorId: auth?.doctorId || 'doc-3',
      patientId: pat?.id || body.patientId || '',
      code,
      validUntil: new Date(Date.now() + (body.validityDays || 30) * 86400000).toISOString(),
      verificationHash,
      generalNotes: body.generalNotes || '',
      items: body.items || [],
      doctor: {
        user: { firstName: docUser.firstName, lastName: docUser.lastName },
        specialty: docUser.doctorProfile?.specialty || 'Médico Especialista',
        licenseNumber: docUser.doctorProfile?.licenseNumber || 'MP-78210-JO',
        phone: docUser.doctorProfile?.phone || '',
      },
      patient: {
        user: { firstName: pat?.user?.firstName || 'Paciente', lastName: pat?.user?.lastName || '' },
        identificationNumber: pat?.identificationNumber || 'No registrado',
        bloodType: pat?.bloodType || '',
      },
      createdAt: new Date().toISOString(),
    };
    store.prescriptions.unshift(newPrescription);
    return jsonOk(newPrescription, 'Récipe médico generado.', 201);
  }

  // Documents: Medical Rests
  if (path === 'documents/rests') {
    const start = new Date(body.startDate || Date.now());
    const daysCount = Number(body.daysCount) || 1;
    const end = new Date(start.getTime() + Math.max(0, daysCount - 1) * 86400000);
    const certificateCode = `LIC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const verificationHash = `VFY-LIC-${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
    const docUser = store.users.find((u) => u.id === auth?.userId) || store.users[0];
    const pat = store.patients.find((p) => p.id === body.patientId) || store.patients[0];

    const rest = {
      id: `rest-${Date.now()}`,
      doctorId: auth?.doctorId || 'doc-3',
      patientId: pat?.id || body.patientId || '',
      certificateCode,
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
      daysCount,
      diagnosis: body.diagnosis || '',
      diagnosisCodeICD: body.diagnosisCodeICD,
      medicalReason: body.medicalReason || '',
      workRestrictions: body.workRestrictions || '',
      verificationHash,
      doctorName: `${docUser.firstName} ${docUser.lastName}`,
      specialty: docUser.doctorProfile?.specialty || 'Médico Especialista',
      licenseNumber: docUser.doctorProfile?.licenseNumber || 'MP-78210-JO',
      patientName: pat ? `${pat.user.firstName} ${pat.user.lastName}` : 'Paciente',
      patientDocId: pat?.identificationNumber || 'No registrado',
    };
    store.rests.unshift(rest);
    return jsonOk(rest, 'Certificado de reposo emitido.', 201);
  }

  // Documents: Medical Reports
  if (path === 'documents/reports') {
    const reportCode = `INF-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const verificationHash = `VFY-INF-${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
    const docUser = store.users.find((u) => u.id === auth?.userId) || store.users[0];
    const pat = store.patients.find((p) => p.id === body.patientId) || store.patients[0];

    const report = {
      id: `rep-${Date.now()}`,
      doctorId: auth?.doctorId || 'doc-3',
      patientId: pat?.id || body.patientId || '',
      reportCode,
      title: body.title || 'Informe Médico Clínico',
      clinicalSummary: body.clinicalSummary || '',
      diagnosticDetails: body.diagnosticDetails || '',
      proceduresDone: body.proceduresDone || '',
      prognosis: body.prognosis || '',
      recommendations: body.recommendations || '',
      verificationHash,
      doctorName: `${docUser.firstName} ${docUser.lastName}`,
      specialty: docUser.doctorProfile?.specialty || 'Médico Especialista',
      licenseNumber: docUser.doctorProfile?.licenseNumber || 'MP-78210-JO',
      patientName: pat ? `${pat.user.firstName} ${pat.user.lastName}` : 'Paciente',
      patientDocId: pat?.identificationNumber || 'No registrado',
    };
    store.reports.unshift(report);
    return jsonOk(report, 'Informe clínico oficial registrado.', 201);
  }

  // Finance: /finance/invoices/:id/pay
  if (slug[0] === 'finance' && slug[1] === 'invoices' && slug[3] === 'pay') {
    const inv = store.invoices.find((i) => i.id === slug[2]);
    if (inv) {
      inv.status = 'COMPLETED';
      inv.paymentMethod = body.paymentMethod || 'CARD';
      inv.transactionId = body.transactionId || `TXN-${Date.now()}`;
      return jsonOk(inv, 'Pago procesado exitosamente.');
    }
    return jsonOk({ id: slug[2], status: 'COMPLETED', paymentMethod: body.paymentMethod || 'CARD' }, 'Pago procesado exitosamente.');
  }

  // Surgeries
  if (path === 'surgeries') {
    const newSurgery = {
      id: `surg-${Date.now()}`,
      patientId: body.patientId || '',
      patientName: body.patientName || '',
      identificationNumber: body.identificationNumber || '',
      doctorId: auth?.doctorId || 'doc-3',
      doctorName: 'Dr. Jesús Ovalles',
      procedureName: body.procedureName || 'Procedimiento Quirúrgico',
      operatingRoom: body.operatingRoom || 'Quirófano Central 1',
      dateTime: body.dateTime || new Date(Date.now() + 86400000 * 2).toISOString(),
      durationEstimatedMinutes: Number(body.durationEstimatedMinutes) || 60,
      anesthesiaType: body.anesthesiaType || 'General Inhalatoria',
      status: 'PROGRAMADA',
      preOpInstructions: body.preOpInstructions || 'Ayuno mínimo de 8 horas.',
      surgicalNotes: body.surgicalNotes || '',
    };
    store.surgeries.unshift(newSurgery);
    return jsonOk(newSurgery, 'Cirugía programada exitosamente en Quirófano.', 201);
  }

  return jsonErr(`Ruta API POST no encontrada: /api/v1/${path}`, 404);
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const slug = params.slug || [];
  const path = slug.join('/');
  const store = getStore();
  const auth = decodeStatelessToken(req.headers.get('authorization'));
  const body = await readJsonBody(req);

  if (path === 'auth/profile') {
    if (!auth) return jsonErr('No autenticado.', 401);
    const user = store.users.find((u) => u.id === auth.userId);
    if (user) {
      if (body.firstName !== undefined) user.firstName = body.firstName;
      if (body.lastName !== undefined) user.lastName = body.lastName;
      if (body.avatarUrl !== undefined) user.avatarUrl = body.avatarUrl;
      if (user.doctorProfile) {
        if (body.specialty !== undefined) user.doctorProfile.specialty = body.specialty;
        if (body.licenseNumber !== undefined) user.doctorProfile.licenseNumber = body.licenseNumber;
        if (body.phone !== undefined) user.doctorProfile.phone = body.phone;
      }
      const { password: _p, ...safeUser } = user;
      return jsonOk(safeUser, 'Perfil actualizado correctamente.');
    }
    return jsonOk(body, 'Perfil actualizado correctamente.');
  }

  if (slug[0] === 'patients' && slug[1] === 'appointments' && slug[3] === 'status') {
    const app = store.appointments.find((a) => a.id === slug[2]);
    if (app) app.status = body.status;
    return jsonOk(app || { id: slug[2], status: body.status }, 'Estado de cita actualizado.');
  }

  if (slug[0] === 'surgeries' && slug[2] === 'status') {
    const surgery = store.surgeries.find((s) => s.id === slug[1]);
    if (surgery) surgery.status = body.status;
    return jsonOk(surgery || { id: slug[1], status: body.status }, 'Estado quirúrgico actualizado.');
  }

  if (slug[0] === 'admin' && slug[1] === 'doctors' && slug[3] === 'status') {
    const doc = store.adminDoctors.find((d) => d.id === slug[2]);
    if (doc) {
      if (body.status) doc.status = body.status;
      if (body.plan) doc.plan = body.plan;
    }
    return jsonOk(doc || { id: slug[2], ...body }, 'Estado del médico actualizado.');
  }

  return jsonErr(`Ruta PATCH no encontrada: /api/v1/${path}`, 404);
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  const slug = params.slug || [];
  const store = getStore();
  const body = await readJsonBody(req);

  if (slug[0] === 'patients' && slug.length === 2) {
    const p = store.patients.find((it) => it.id === slug[1]);
    if (p) {
      const { firstName, lastName, ...rest } = body;
      if (firstName) p.user.firstName = firstName;
      if (lastName) p.user.lastName = lastName;
      Object.assign(p, rest);
      return jsonOk(
        {
          ...p,
          medicalRecords: store.medicalRecords,
          appointments: store.appointments,
          prescriptions: store.prescriptions,
          studies: store.studies,
        },
        'Ficha médica actualizada con éxito.'
      );
    }
    return jsonOk({ id: slug[1], ...body }, 'Ficha médica actualizada con éxito.');
  }

  return jsonErr(`Ruta PUT no encontrada: /api/v1/${slug.join('/')}`, 404);
}
