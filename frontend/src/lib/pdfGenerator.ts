// Pure TypeScript PDF 1.4 generator (A4, zero native/font file dependencies for Vercel serverless)

function escapePdfText(input: string): string {
  // Normalize Spanish accented characters into WinAnsi/ASCII-safe readable equivalents for Type1 Helvetica
  const normalized = (input || '')
    .replace(/á/g, 'a').replace(/Á/g, 'A')
    .replace(/é/g, 'e').replace(/É/g, 'E')
    .replace(/í/g, 'i').replace(/Í/g, 'I')
    .replace(/ó/g, 'o').replace(/Ó/g, 'O')
    .replace(/ú/g, 'u').replace(/Ú/g, 'U')
    .replace(/ñ/g, 'n').replace(/Ñ/g, 'N')
    .replace(/ü/g, 'u').replace(/Ü/g, 'U')
    .replace(/°/g, 'o')
    .replace(/[^\x20-\x7E]/g, ' ');
  return normalized
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars = 84): string[] {
  const words = (text || '').split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current.trim());
  return lines.length > 0 ? lines : [''];
}

interface PdfLine {
  text: string;
  size: number;
  bold?: boolean;
  y: number;
  x?: number;
  color?: string;
}

function buildA4Pdf(lines: PdfLine[]): Buffer {
  const commands: string[] = [
    // Top blue accent bar
    '0.118 0.251 0.686 rg',
    '40 792 515 5 re f',
    // Divider line under header
    '0.796 0.835 0.882 RG 1 w',
    '40 725 m 555 725 l S',
    // Patient summary box
    '0.973 0.980 0.988 rg',
    '40 645 515 48 re f',
    '0.886 0.910 0.941 RG 0.8 w',
    '40 645 515 48 re S',
    // Footer verification box & signature line
    '0.973 0.980 0.988 rg',
    '40 70 250 52 re f',
    '0.886 0.910 0.941 RG 0.8 w',
    '40 70 250 52 re S',
    '0.580 0.639 0.722 RG 1 w',
    '355 110 m 555 110 l S',
  ];

  for (const line of lines) {
    const font = line.bold ? '/F1' : '/F2';
    const x = line.x ?? 45;
    const color = line.color ?? '0.059 0.090 0.165';
    commands.push(
      `BT ${color} rg ${font} ${line.size} Tf ${x} ${line.y} Td (${escapePdfText(line.text)}) Tj ET`
    );
  }

  const stream = commands.join('\n');
  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `6 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objs.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, 'utf8');
}

function baseHeaderAndFooter(
  title: string,
  doctorName: string,
  specialty: string,
  licenseNumber: string,
  patientName: string,
  patientDocId: string,
  verificationHash: string
): PdfLine[] {
  const today = new Date().toLocaleDateString('es-ES');
  return [
    { text: 'MEDICO AL DIA', size: 15, bold: true, x: 40, y: 768 },
    { text: 'Centro Medico de Especialidades y Telemedicina Integral', size: 8.5, x: 40, y: 753, color: '0.392 0.455 0.545' },
    { text: doctorName, size: 10, bold: true, x: 350, y: 768 },
    { text: specialty, size: 8.5, x: 350, y: 755, color: '0.278 0.333 0.412' },
    { text: `Mat. Profesional: ${licenseNumber}`, size: 8, x: 350, y: 743, color: '0.392 0.455 0.545' },
    { text: title.toUpperCase(), size: 11.5, bold: true, x: 45, y: 704, color: '0.118 0.227 0.541' },
    { text: `PACIENTE: ${patientName}`, size: 9.5, bold: true, x: 50, y: 675 },
    { text: `DOC. IDENTIDAD: ${patientDocId || 'No registrado'}`, size: 9, x: 330, y: 675 },
    { text: `FECHA DE EMISION: ${today}`, size: 9, x: 50, y: 658 },
    // Footer
    { text: 'VALIDACION DIGITAL Y FIRMA ELECTRONICA', size: 7.5, bold: true, x: 48, y: 110, color: '0.008 0.518 0.780' },
    { text: `Codigo Verificador: ${verificationHash}`, size: 7.5, x: 48, y: 97, color: '0.278 0.333 0.412' },
    { text: 'Firma Digital Validada mediante Patron / PIN FIDO2', size: 7.5, bold: true, x: 48, y: 84, color: '0.020 0.588 0.412' },
    { text: doctorName, size: 9.5, bold: true, x: 365, y: 97 },
    { text: `${specialty} - Mat. ${licenseNumber}`, size: 7.5, x: 365, y: 84, color: '0.392 0.455 0.545' },
  ];
}

export function generatePrescriptionPdfBuffer(data: {
  doctorName: string;
  specialty: string;
  licenseNumber: string;
  patientName: string;
  patientDocId: string;
  code: string;
  verificationHash: string;
  items: Array<{
    medicationName: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
  }>;
  notes?: string;
}): Buffer {
  const lines = baseHeaderAndFooter(
    `RECIPE MEDICO OFICIAL - Nro. ${data.code}`,
    data.doctorName,
    data.specialty,
    data.licenseNumber,
    data.patientName,
    data.patientDocId,
    data.verificationHash
  );

  let y = 615;
  lines.push({ text: 'Rp. / Prescripcion Farmacologica:', size: 12, bold: true, x: 45, y });
  y -= 24;

  data.items.forEach((item, idx) => {
    lines.push({
      text: `${idx + 1}. ${item.medicationName} (${item.dosage})`,
      size: 10.5,
      bold: true,
      x: 50,
      y,
      color: '0.118 0.251 0.686',
    });
    y -= 15;
    lines.push({
      text: `Posologia: ${item.frequency} durante ${item.duration}`,
      size: 9.5,
      x: 58,
      y,
    });
    y -= 14;
    if (item.instructions) {
      for (const wrapped of wrapText(`Indicaciones: ${item.instructions}`, 78)) {
        lines.push({ text: wrapped, size: 8.5, x: 58, y, color: '0.392 0.455 0.545' });
        y -= 13;
      }
    }
    y -= 10;
  });

  if (data.notes) {
    y -= 8;
    lines.push({ text: 'Indicaciones Generales y Cuidados:', size: 10, bold: true, x: 45, y });
    y -= 15;
    for (const wrapped of wrapText(data.notes, 84)) {
      lines.push({ text: wrapped, size: 9, x: 45, y, color: '0.278 0.333 0.412' });
      y -= 13;
    }
  }

  return buildA4Pdf(lines);
}

export function generateRestPdfBuffer(data: {
  doctorName: string;
  specialty: string;
  licenseNumber: string;
  patientName: string;
  patientDocId: string;
  certificateCode: string;
  daysCount: number;
  startDate: string;
  endDate: string;
  diagnosis: string;
  diagnosisCodeICD?: string;
  medicalReason: string;
  workRestrictions?: string;
  verificationHash: string;
}): Buffer {
  const lines = baseHeaderAndFooter(
    `CERTIFICADO DE REPOSO MEDICO - ${data.certificateCode}`,
    data.doctorName,
    data.specialty,
    data.licenseNumber,
    data.patientName,
    data.patientDocId,
    data.verificationHash
  );

  let y = 615;
  const intro = `Por medio del presente documento clinico, ${data.doctorName}, especialista en ${data.specialty} (Matricula ${data.licenseNumber}), hace constar que el paciente ${data.patientName} (Doc. Identidad ${data.patientDocId}) fue evaluado clinicamente y requiere reposo medico obligatorio.`;
  for (const w of wrapText(intro, 84)) {
    lines.push({ text: w, size: 10, x: 45, y });
    y -= 15;
  }

  y -= 14;
  lines.push({ text: `PERIODO DE REPOSO: ${data.daysCount} dias continuos`, size: 11, bold: true, x: 50, y, color: '0.118 0.251 0.686' });
  y -= 16;
  lines.push({ text: `Desde: ${data.startDate}    Hasta: ${data.endDate}`, size: 9.5, x: 50, y });
  y -= 16;
  lines.push({ text: `Diagnostico: ${data.diagnosis} ${data.diagnosisCodeICD ? `(CIE-10: ${data.diagnosisCodeICD})` : ''}`, size: 9.5, bold: true, x: 50, y });
  y -= 24;

  lines.push({ text: 'Fundamentacion Clinica:', size: 10, bold: true, x: 45, y });
  y -= 15;
  for (const w of wrapText(data.medicalReason, 84)) {
    lines.push({ text: w, size: 9.5, x: 45, y });
    y -= 14;
  }

  if (data.workRestrictions) {
    y -= 12;
    lines.push({ text: 'Restricciones Laborales y Recomendaciones:', size: 10, bold: true, x: 45, y });
    y -= 15;
    for (const w of wrapText(data.workRestrictions, 84)) {
      lines.push({ text: w, size: 9.5, x: 45, y });
      y -= 14;
    }
  }

  return buildA4Pdf(lines);
}

export function generateReportPdfBuffer(data: {
  doctorName: string;
  specialty: string;
  licenseNumber: string;
  patientName: string;
  patientDocId: string;
  reportCode: string;
  title: string;
  clinicalSummary: string;
  diagnosticDetails: string;
  proceduresDone?: string;
  prognosis?: string;
  recommendations: string;
  verificationHash: string;
}): Buffer {
  const lines = baseHeaderAndFooter(
    `INFORME CLINICO / PARTE MEDICO - ${data.reportCode}`,
    data.doctorName,
    data.specialty,
    data.licenseNumber,
    data.patientName,
    data.patientDocId,
    data.verificationHash
  );

  let y = 615;
  const sections: Array<[string, string | undefined]> = [
    ['1. Resumen Clinico y Antecedentes', data.clinicalSummary],
    ['2. Hallazgos y Diagnostico Clinico', data.diagnosticDetails],
    ['3. Procedimientos y Estudios Realizados', data.proceduresDone],
    ['4. Pronostico Evolutivo', data.prognosis],
    ['5. Plan Terapeutico y Recomendaciones', data.recommendations],
  ];

  for (const [heading, content] of sections) {
    if (!content) continue;
    lines.push({ text: heading.toUpperCase(), size: 10, bold: true, x: 45, y, color: '0.118 0.227 0.541' });
    y -= 14;
    for (const w of wrapText(content, 84)) {
      lines.push({ text: w, size: 9.5, x: 45, y });
      y -= 14;
    }
    y -= 10;
  }

  return buildA4Pdf(lines);
}
