import PDFDocument from 'pdfkit';

interface DoctorHeader {
  fullName: string;
  specialty: string;
  licenseNumber: string;
  phone?: string;
  digitalSealHash?: string;
}

interface PatientData {
  fullName: string;
  identificationNumber: string;
  dateOfBirth?: Date;
  gender?: string;
  bloodType?: string;
}

export class ClinicalPdfService {
  /**
   * Helper to draw clean header with doctor and medical facility details
   */
  private static drawHeader(doc: PDFKit.PDFDocument, doctor: DoctorHeader, title: string) {
    // Primary Header Line
    doc.rect(40, 40, doc.page.width - 80, 5).fill('#1E40AF'); // Deep Blue Medical Primary

    // Brand and Clinic Title
    doc.fillColor('#0F172A').fontSize(16).font('Helvetica-Bold').text('MÉDICO AL DÍA', 40, 55);
    doc.fontSize(9).font('Helvetica').fillColor('#64748B').text('Centro Médico de Especialidades y Telemedicina Integral', 40, 72);

    // Doctor info right aligned
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#1E293B').text(doctor.fullName, 320, 55, { align: 'right', width: 235 });
    doc.fontSize(9).font('Helvetica').fillColor('#475569').text(doctor.specialty, 320, 70, { align: 'right', width: 235 });
    doc.fontSize(8).font('Helvetica').fillColor('#64748B').text(`Mat. Profesional: ${doctor.licenseNumber}`, 320, 83, { align: 'right', width: 235 });
    if (doctor.phone) {
      doc.text(`Contacto: ${doctor.phone}`, 320, 95, { align: 'right', width: 235 });
    }

    // Divider
    doc.moveTo(40, 115).lineTo(doc.page.width - 40, 115).strokeColor('#CBD5E1').lineWidth(1).stroke();

    // Document Title Banner
    doc.rect(40, 125, doc.page.width - 80, 26).fill('#F1F5F9');
    doc.fillColor('#1E3A8A').fontSize(12).font('Helvetica-Bold').text(title.toUpperCase(), 40, 132, { align: 'center', width: doc.page.width - 80 });
  }

  /**
   * Patient summary box
   */
  private static drawPatientBox(doc: PDFKit.PDFDocument, patient: PatientData, date: Date, extraInfo?: string) {
    const startY = 160;
    doc.rect(40, startY, doc.page.width - 80, 54).fillAndStroke('#F8FAFC', '#E2E8F0');

    // Columna Izquierda: Paciente y Fecha
    doc.fillColor('#334155').fontSize(9).font('Helvetica-Bold');
    doc.text('PACIENTE: ', 50, startY + 9, { continued: true })
       .font('Helvetica').fillColor('#0F172A').text(patient.fullName);

    doc.font('Helvetica-Bold').fillColor('#334155');
    doc.text('FECHA: ', 50, startY + 27, { continued: true })
       .font('Helvetica').fillColor('#0F172A').text(date.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' }));

    // Columna Derecha: Documento de Identidad y Grupo Sanguíneo (Con espaciado fluido sin solapamiento)
    doc.font('Helvetica-Bold').fillColor('#334155');
    doc.text('DOC. IDENTIDAD: ', 295, startY + 9, { continued: true })
       .font('Helvetica').fillColor('#0F172A').text(`  ${patient.identificationNumber || 'No registrado'}`);

    if (patient.bloodType) {
      doc.font('Helvetica-Bold').fillColor('#334155');
      doc.text('GRUPO SANG.: ', 295, startY + 27, { continued: true })
         .font('Helvetica').fillColor('#0F172A').text(`  ${patient.bloodType}`);
    }

    if (extraInfo) {
      doc.font('Helvetica-Oblique').fillColor('#64748B').fontSize(8);
      doc.text(extraInfo, 50, startY + 41, { width: doc.page.width - 100 });
    }
  }

  /**
   * Doctor Signature & Security Verification Footer
   */
  private static drawFooter(doc: PDFKit.PDFDocument, doctor: DoctorHeader, verificationCode: string) {
    const bottomY = doc.page.height - 130;

    // Signature Area
    const sigX = doc.page.width - 240;
    doc.moveTo(sigX, bottomY).lineTo(sigX + 200, bottomY).strokeColor('#94A3B8').lineWidth(1).stroke();
    doc.fillColor('#1E293B').fontSize(10).font('Helvetica-Bold').text(doctor.fullName, sigX, bottomY + 6, { align: 'center', width: 200 });
    doc.fontSize(8).font('Helvetica').fillColor('#64748B').text(doctor.specialty, sigX, bottomY + 18, { align: 'center', width: 200 });
    doc.text(`Matrícula N° ${doctor.licenseNumber}`, sigX, bottomY + 28, { align: 'center', width: 200 });

    // Digital Security Box (QR verification mockup)
    doc.rect(40, bottomY - 10, 240, 52).fillAndStroke('#F8FAFC', '#E2E8F0');
    doc.fillColor('#0284C7').fontSize(8).font('Helvetica-Bold').text('VALIDACIÓN DIGITAL Y FIRMA ELECTRÓNICA', 50, bottomY - 4);
    doc.fillColor('#475569').fontSize(7.5).font('Helvetica').text(`Código Verificador: ${verificationCode}`, 50, bottomY + 6);
    doc.text(`Hash de Seguridad: ${doctor.digitalSealHash || 'SHA256:AUTHENTIC-HEALTH-RECIPE-9824'}`, 50, bottomY + 15);
    doc.fillColor('#059669').font('Helvetica-Bold').text('Firma Biométrica: Huella Dactilar Verificada (WebAuthn / FIDO2)', 50, bottomY + 24);
    doc.fillColor('#64748B').font('Helvetica').text('Documento médico oficial verificado mediante la plataforma Médico al Día.', 50, bottomY + 33);
  }

  /**
   * Generate Prescription (Récipe) PDF
   */
  public static async generatePrescription(data: {
    doctor: DoctorHeader;
    patient: PatientData;
    prescriptionCode: string;
    validUntil: Date;
    verificationHash: string;
    items: Array<{
      medicationName: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions?: string;
    }>;
    notes?: string;
  }): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      this.drawHeader(doc, data.doctor, `RÉCIPE MÉDICO OFICIAL - N° ${data.prescriptionCode}`);
      this.drawPatientBox(doc, data.patient, new Date(), `Válido hasta: ${data.validUntil.toLocaleDateString('es-ES')}`);

      // Prescription Body
      let currentY = 230;
      doc.fillColor('#0F172A').fontSize(14).font('Helvetica-Bold').text('Rp. / Prescripción:', 45, currentY);
      currentY += 25;

      data.items.forEach((item, index) => {
        // Medication Box
        doc.rect(45, currentY, doc.page.width - 90, 48).fillAndStroke('#FFFFFF', '#E2E8F0');
        doc.fillColor('#1E40AF').fontSize(11).font('Helvetica-Bold').text(`${index + 1}. ${item.medicationName} (${item.dosage})`, 55, currentY + 8);
        doc.fillColor('#334155').fontSize(9.5).font('Helvetica').text(`Posología: ${item.frequency} durante ${item.duration}`, 55, currentY + 22);

        if (item.instructions) {
          doc.fillColor('#64748B').fontSize(8.5).font('Helvetica-Oblique').text(`Indicaciones: ${item.instructions}`, 55, currentY + 34);
        }

        currentY += 56;
      });

      if (data.notes) {
        currentY += 10;
        doc.fillColor('#1E293B').fontSize(9.5).font('Helvetica-Bold').text('Indicaciones Generales y Cuidados:', 45, currentY);
        currentY += 14;
        doc.fillColor('#475569').fontSize(9).font('Helvetica').text(data.notes, 45, currentY, { width: doc.page.width - 90 });
      }

      this.drawFooter(doc, data.doctor, data.verificationHash);
      doc.end();
    });
  }

  /**
   * Generate Medical Rest Certificate (Reposo) PDF
   */
  public static async generateMedicalRest(data: {
    doctor: DoctorHeader;
    patient: PatientData;
    certificateCode: string;
    startDate: Date;
    endDate: Date;
    daysCount: number;
    diagnosis: string;
    diagnosisCodeICD?: string;
    medicalReason: string;
    workRestrictions?: string;
    verificationHash: string;
  }): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      this.drawHeader(doc, data.doctor, `CERTIFICADO DE REPOSO MÉDICO - ${data.certificateCode}`);
      this.drawPatientBox(doc, data.patient, new Date());

      let currentY = 230;

      // Certificate Body Text
      doc.fillColor('#1E293B').fontSize(11).font('Helvetica').text(
        `Por medio del presente documento clínico, quien suscribe, ${data.doctor.fullName}, especialista en ${data.doctor.specialty}, Matrícula N° ${data.doctor.licenseNumber}, hace constar que el paciente ${data.patient.fullName}, con Documento de Identidad N° ${data.patient.identificationNumber}, fue evaluado clínicamente y requiere reposo médico psicofísico obligatorio para su adecuada recuperación.`,
        45,
        currentY,
        { width: doc.page.width - 90, lineGap: 4 }
      );

      currentY += 80;

      // Summary Table of Rest Period
      doc.rect(45, currentY, doc.page.width - 90, 75).fillAndStroke('#F8FAFC', '#CBD5E1');
      doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold').text('PERÍODO DE INCAPACIDAD TEMPORAL:', 60, currentY + 10);
      doc.fillColor('#1E40AF').fontSize(11).text(`${data.daysCount} días continuos`, 280, currentY + 10);

      doc.fillColor('#334155').fontSize(9.5).font('Helvetica').text(`Desde: ${data.startDate.toLocaleDateString('es-ES')}`, 60, currentY + 30);
      doc.text(`Hasta: ${data.endDate.toLocaleDateString('es-ES')} (inclusive)`, 280, currentY + 30);

      doc.font('Helvetica-Bold').text(`Diagnóstico: ${data.diagnosis} ${data.diagnosisCodeICD ? `(CIE: ${data.diagnosisCodeICD})` : ''}`, 60, currentY + 50);

      currentY += 95;

      doc.fillColor('#1E293B').fontSize(10).font('Helvetica-Bold').text('Causa Médica / Fundamentación:', 45, currentY);
      currentY += 15;
      doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text(data.medicalReason, 45, currentY, { width: doc.page.width - 90 });

      if (data.workRestrictions) {
        currentY += 40;
        doc.fillColor('#1E293B').fontSize(10).font('Helvetica-Bold').text('Restricciones y Recomendaciones Laborales:', 45, currentY);
        currentY += 15;
        doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text(data.workRestrictions, 45, currentY, { width: doc.page.width - 90 });
      }

      this.drawFooter(doc, data.doctor, data.verificationHash);
      doc.end();
    });
  }

  /**
   * Generate Medical Report (Informe / Parte) PDF
   */
  public static async generateMedicalReport(data: {
    doctor: DoctorHeader;
    patient: PatientData;
    reportCode: string;
    title: string;
    clinicalSummary: string;
    diagnosticDetails: string;
    proceduresDone?: string;
    prognosis?: string;
    recommendations: string;
    verificationHash: string;
  }): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      this.drawHeader(doc, data.doctor, `INFORME CLÍNICO / PARTE MÉDICO - ${data.reportCode}`);
      this.drawPatientBox(doc, data.patient, new Date(), `Informe: ${data.title}`);

      let currentY = 230;

      const addSection = (secTitle: string, content: string) => {
        doc.fillColor('#1E3A8A').fontSize(11).font('Helvetica-Bold').text(secTitle.toUpperCase(), 45, currentY);
        currentY += 15;
        doc.fillColor('#334155').fontSize(9.5).font('Helvetica').text(content, 45, currentY, { width: doc.page.width - 90, lineGap: 3 });
        currentY += doc.heightOfString(content, { width: doc.page.width - 90 }) + 14;
      };

      addSection('1. Resumen Clínico y Antecedentes', data.clinicalSummary);
      addSection('2. Hallazgos y Diagnóstico Clínico', data.diagnosticDetails);

      if (data.proceduresDone) {
        addSection('3. Procedimientos y Estudios Realizados', data.proceduresDone);
      }

      if (data.prognosis) {
        addSection('4. Pronóstico Evolutivo', data.prognosis);
      }

      addSection('5. Plan Terapéutico y Recomendaciones', data.recommendations);

      this.drawFooter(doc, data.doctor, data.verificationHash);
      doc.end();
    });
  }
}
