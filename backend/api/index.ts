import type { Request, Response } from 'express';
import app from '../src/app';
import { ensureDatabaseConnection } from '../src/config';

export default async function handler(req: Request, res: Response) {
  await ensureDatabaseConnection();
  return app(req, res);
}
