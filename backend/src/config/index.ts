import dotenv from 'dotenv';
import path from 'path';
import net from 'net';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const isVercel = Boolean(process.env.VERCEL);
const resolvedUploadDir = isVercel
  ? path.join('/tmp', 'uploads')
  : path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads');

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  isVercel,
  jwt: {
    secret: process.env.JWT_SECRET || 'super_secret_jwt_key_ehr_enterprise_security_2026_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  storage: {
    driver: process.env.STORAGE_DRIVER || 'local',
    uploadDir: resolvedUploadDir,
  },
};

// Global Prisma singleton
export const prisma = new PrismaClient({
  log: ['error'],
});

export let isDatabaseConnected = false;

// Fast non-blocking check for PostgreSQL availability (local socket or remote DATABASE_URL)
export function checkDatabaseConnection(): Promise<boolean> {
  const dbUrl = process.env.DATABASE_URL || '';
  const isLocalDb = !dbUrl || dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1');

  // On Vercel without a remote DB URL, immediately use high-speed in-memory engine
  if (isVercel && isLocalDb) {
    isDatabaseConnected = false;
    return Promise.resolve(false);
  }

  // If a remote cloud PostgreSQL URL is provided (Neon, Supabase, Vercel Postgres, etc.), connect via Prisma
  if (!isLocalDb) {
    return prisma.$connect()
      .then(() => {
        isDatabaseConnected = true;
        console.log('✅ Base de datos PostgreSQL en la nube conectada exitosamente.');
        return true;
      })
      .catch(() => {
        isDatabaseConnected = false;
        console.log('⚡ Base de datos remota no disponible. Motor de alta velocidad en memoria activado.');
        return false;
      });
  }

  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);

    socket.on('connect', () => {
      socket.destroy();
      prisma.$connect()
        .then(() => {
          isDatabaseConnected = true;
          console.log('✅ Base de datos PostgreSQL conectada exitosamente.');
          resolve(true);
        })
        .catch(() => {
          isDatabaseConnected = false;
          console.log('⚡ Modo rápido en memoria activado (0ms latencia para demostración clínica).');
          resolve(false);
        });
    });

    socket.on('timeout', () => {
      socket.destroy();
      isDatabaseConnected = false;
      console.log('⚡ PostgreSQL puerto 5432 no detectado. Motor de alta velocidad en memoria activado (0ms).');
      resolve(false);
    });

    socket.on('error', () => {
      socket.destroy();
      isDatabaseConnected = false;
      console.log('⚡ PostgreSQL puerto 5432 cerrado. Motor de alta velocidad en memoria activado (0ms).');
      resolve(false);
    });

    socket.connect(5432, '127.0.0.1');
  });
}

// Initial check on load (awaitable in serverless cold starts)
export const dbCheckPromise = checkDatabaseConnection();

export async function ensureDatabaseConnection(): Promise<boolean> {
  if (isDatabaseConnected) return true;
  const dbUrl = process.env.DATABASE_URL || '';
  const isLocalDb = !dbUrl || dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1');
  if (isVercel && isLocalDb) return false;
  return checkDatabaseConnection();
}
