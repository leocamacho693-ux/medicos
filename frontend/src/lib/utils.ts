import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: currency,
  }).format(amount);
}

export function formatTime(dateString: string | Date): string {
  if (!dateString) return "";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDate(dateString: string | Date): string {
  if (!dateString) return "";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(dateString: string | Date): string {
  if (!dateString) return "";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function calculateAge(dateOfBirth: string | Date): number {
  if (!dateOfBirth) return 0;
  const dob = typeof dateOfBirth === "string" ? new Date(dateOfBirth) : dateOfBirth;
  const diff = Date.now() - dob.getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
}

export function translateAppointmentStatus(status?: string): string {
  switch (status) {
    case 'CONFIRMED':
      return 'Confirmada';
    case 'PENDING':
      return 'Pendiente';
    case 'IN_PROGRESS':
      return 'En Consulta';
    case 'COMPLETED':
      return 'Completada';
    case 'CANCELLED':
      return 'Cancelada';
    case 'NO_SHOW':
      return 'No asistió';
    default:
      return status || '';
  }
}

export function translateStudyType(type?: string): string {
  switch (type) {
    case 'XRAY':
      return 'Radiografía (Rayos X)';
    case 'CT_SCAN':
      return 'Tomografía Computarizada (TAC)';
    case 'MRI':
      return 'Resonancia Magnética (RMN)';
    case 'ULTRASOUND':
      return 'Ecografía / Ultrasonido';
    case 'LABORATORY':
      return 'Laboratorio Clínico';
    case 'CARDIOLOGY':
      return 'Cardiología / ECG';
    case 'PATHOLOGY':
      return 'Anatomía Patológica';
    default:
      return type || 'Otro Estudio';
  }
}

export function translatePaymentStatus(status?: string): string {
  switch (status) {
    case 'COMPLETED':
      return 'Pagado';
    case 'PENDING':
      return 'Pendiente';
    case 'FAILED':
      return 'Fallido';
    case 'REFUNDED':
      return 'Reembolsado';
    default:
      return status || '';
  }
}

export function translatePaymentMethod(method?: string): string {
  switch (method) {
    case 'CARD':
      return 'Tarjeta de Débito/Crédito';
    case 'CASH':
      return 'Efectivo';
    case 'BANK_TRANSFER':
      return 'Transferencia Bancaria';
    case 'INSURANCE':
      return 'Seguro Médico';
    case 'DIGITAL_WALLET':
      return 'Billetera Digital';
    default:
      return method || 'No especificado';
  }
}
