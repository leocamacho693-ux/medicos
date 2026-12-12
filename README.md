# MediConnect EHR - Sistema Integral de Gestión Médica y Portal de Pacientes

Plataforma empresarial de salud digital (HealthTech / Electronic Health Records) desarrollada con arquitectura desacoplada en dos aplicaciones independientes:

```text
/
├── backend/                  # API RESTful, lógica de negocio, seguridad, generación de PDFs y almacenamiento
│   ├── src/
│   │   ├── config/           # Variables de entorno, conexión DB, configuración S3/Storage
│   │   ├── controllers/      # Controladores por dominio (auth, pacientes, consultas, estudios, documentos, finanzas)
│   │   ├── middlewares/      # JWT Auth, RBAC (Doctor vs Paciente), validación Zod, manejo de errores, Multer
│   │   ├── routes/           # Definición de rutas v1
│   │   ├── services/         # Lógica de negocio pura y generador de PDFs clínicos
│   │   ├── validators/       # Esquemas Zod para payloads y parámetros
│   │   └── app.ts
│   ├── prisma/               # Esquema de base de datos PostgreSQL (schema.prisma) y seeds
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/                 # Aplicación Web Next.js (App Router) con dos portales aislados
    ├── src/
    │   ├── app/
    │   │   ├── (auth)/       # Login, registro y recuperación de contraseña
    │   │   ├── (doctor)/     # Dashboard clínico completo para el médico
    │   │   └── (patient)/    # Portal autogestionable para el paciente
    │   ├── components/
    │   │   ├── ui/           # Componentes base (Shadcn/UI + Tailwind CSS)
    │   │   ├── viewer/       # Visor avanzado de imágenes médicas (RX / Tomografías)
    │   │   ├── clinical/     # Generadores de récipes, reposos, informes y partes médicos
    │   │   └── shared/       # Tablas, calendarios, modales de pago
    │   ├── hooks/            # Custom hooks (React Query / TanStack Query)
    │   ├── lib/              # Cliente Axios/Fetch con interceptores JWT, formateadores
    │   ├── store/            # Estado global (Zustand) para sesión y paciente activo
    │   └── types/            # Interfaces TypeScript compartidas
    ├── package.json
    └── tsconfig.json
```

---

## 🚀 Puesta en Marcha Rápida

### 1. Configuración del Backend (`/backend`)
```bash
cd backend
npm install

# Copiar variables de entorno
cp .env.example .env

# Generar cliente de Prisma y ejecutar migraciones en PostgreSQL
npx prisma generate
npx prisma migrate dev --name init

# Cargar datos iniciales de prueba (Médicos, Pacientes, Citas, Récipes, RX)
npm run prisma:seed

# Iniciar servidor en modo desarrollo (Puerto 5000)
npm run dev
```

### 2. Configuración del Frontend (`/frontend`)
```bash
cd frontend
npm install

# Copiar variables de entorno
cp .env.example .env.local

# Iniciar servidor Next.js en modo desarrollo (Puerto 3000)
npm run dev
```

---

## 🔑 Credenciales de Prueba Pre-cargadas (Seed)

| Rol | Correo Electrónico | Contraseña | Perfil Clínico |
|---|---|---|---|
| **Doctora** | `doctor.martinez@mediconnect.com` | `Password123!` | Dra. Elena Martínez (Cardiología / MP-84920) |
| **Doctor** | `doctor.vargas@mediconnect.com` | `Password123!` | Dr. Alejandro Vargas (Traumatología / MP-91044) |
| **Paciente** | `carlos.gomez@gmail.com` | `Password123!` | Carlos Gómez (DNI: 34.890.120 / HTA G1) |
| **Paciente** | `sofia.rodriguez@gmail.com` | `Password123!` | Sofía Rodríguez (DNI: 40.231.554 / Asma) |

---

## 🩺 Módulos y Capacidades Implementadas

### Backend (`/backend`)
- **Autenticación y RBAC Criptográfico:** JWT con expiración configurable, hashing con `bcryptjs`, y middleware RBAC estricto (`isDoctor`, `isPatient`, `isMedicalStaff`).
- **Esquema Relacional Sanitario (Prisma / PostgreSQL):** Modelos de `User`, `DoctorProfile`, `PatientProfile`, `Appointment`, `MedicalRecord`, `Prescription`, `MedicalRest`, `MedicalReport`, `MedicalStudy` y `Invoice`.
- **Motor Generador de Documentos Médicos (PDFKit):**
  - **Récipes Médicos (Rp.):** Membrete institucional, datos del médico tratante, número de matrícula, código único de receta, lista de medicamentos con dosis y posología, pautas generales y hash criptográfico de verificación.
  - **Certificados de Reposo:** Justificación clínica, cálculo automático de días continuos de incapacidad temporal, fechas de inicio/fin, restricciones laborales y código legal.
  - **Informes y Partes Médicos (Epicrisis):** Resumen de antecedentes, hallazgos diagnósticos, procedimientos realizados, pronóstico y recomendaciones terapéuticas.
  - **Endpoint Público de Auditoría:** `GET /api/v1/documents/verify/:hash` para validar autenticidad de documentos emitidos escaneando el código QR.
- **PACS / RIS Imaging Storage:** Carga de imágenes DICOM, Rayos X, Resonancias y Tomografías mediante `multer` con extracción de metadatos clínicos (KV, grosor de corte, serie UID).
- **Módulo Financiero y Facturación:** Emisión de facturas por consulta médica, cobro con tarjeta, transferencia bancaria y billetera virtual, y métricas de recaudación para el profesional.

### Frontend (`/frontend`)
- **Next.js 14 (App Router) desacoplado:** Portales organizados por grupos de rutas `(auth)`, `(doctor)` y `(patient)`.
- **Visor Avanzado de Imágenes Médicas (RX / Tomografías / RMN):**
  - Modos Pan & Zoom progresivo con ratón.
  - Niveles de ventana (Brillo y Contraste) dinámicos.
  - Inversión de escala de grises (Modo Negativo) para detección de infiltrados y fracturas.
  - Rotación 90° e inversión de eje (Flip espejo).
  - **Regla Caliper Milimétrica:** Medición de estructuras óseas y lesiones directamente en pantalla con escala calibrada en mm.
  - **Presets Clínicos de Ventana (LUT):** Ventana Ósea, Ventana Pulmonar, Partes Blandas y Estándar.
  - **HUD de Datos DICOM:** Visualización de orientación del paciente, grosor de corte, kVp y series UID en tiempo real.
- **Generadores Clínicos Interactivos:**
  - `PrescriptionGeneratorModal`: Creador de récipes con filas dinámicas de medicamentos y descarga instantánea de PDF oficial.
  - `MedicalRestGeneratorModal`: Generador de licencias de reposo con cálculo automático de período y fecha de reincorporación.
  - `MedicalReportGeneratorModal`: Emisor de informes médicos formales con firma electrónica.
  - `VitalSignsForm`: Registro biométrico con cálculo automático de Índice de Masa Corporal (IMC) y categorización de normalidad / alerta.
- **Portal del Paciente:**
  - Consulta de próximas citas y botón de enlace directo a sala de videoconsulta (Telemedicina).
  - Repositorio de recetas médicas descargables en PDF en cualquier momento.
  - Galería de estudios radiológicos con visor integrado.
  - Pasarela de pago de aranceles médicos en línea con comprobante.
- **Gestión de Estado:** Zustand para sesión persistente (`authStore`) y TanStack Query para sincronización de datos con cacheo inteligente.
