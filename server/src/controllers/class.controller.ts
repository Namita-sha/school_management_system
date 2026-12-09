import { Request, Response } from 'express';
import { listClasses } from '../services/class.service';

export const list = async (_req: Request, res: Response): Promise<void> => {
  const classes = await listClasses();
  res.json({ classes });
};