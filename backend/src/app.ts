import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { config } from './config';
import apiRouter from './routes';
import { errorHandler } from './middlewares/error.middleware';

const app: Application = express();

// Trust reverse proxy headers (required by express-rate-limit on Vercel/Render)
app.set('trust proxy', 1);

// Security and standard middlewares
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

const allowedOrigins = [
  config.frontendUrl,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.trycloudflare.com')
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

if (config.env === 'development') {
  app.use(morgan('dev'));
}

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { success: false, message: 'Demasiadas solicitudes desde esta IP, intente más tarde.' },
});
app.use('/api', limiter);

// Serve uploads statically
app.use('/uploads', express.static(config.storage.uploadDir));

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ONLINE',
    service: 'Médico al Día - API de Gestión Médica',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Mount V1 API Routes
app.use('/api/v1', apiRouter);

// Global Error Handler
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(config.port, '0.0.0.0', () => {
    console.log(`🚀 Servidor Médico al Día corriendo en puerto ${config.port} [${config.env}]`);
    console.log(`📡 API Base: http://localhost:${config.port}/api/v1`);
    console.log(`🩺 Health check: http://localhost:${config.port}/health`);
  });
}

export default app;
