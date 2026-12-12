import type { Request, Response } from 'express';
import app from '../src/app';
import { dbCheckPromise } from '../src/config';

export default async function handler(req: Request, res: Response) {
  await dbCheckPromise;
  return app(req, res);
}
