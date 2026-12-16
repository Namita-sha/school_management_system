import { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { getMyClassSubjects } from '../services/studentPortal.service';

export const mySubjects = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  res.json(await getMyClassSubjects(req.user.userId));
};