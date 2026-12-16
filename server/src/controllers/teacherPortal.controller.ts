import { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { getMyClasses, getMyStudents, getMySubjects } from '../services/teacherPortal.service';

export const myClasses = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  res.json(await getMyClasses(req.user.userId));
};

export const myStudents = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  res.json({ students: await getMyStudents(req.user.userId) });
};

export const mySubjects = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  res.json({ subjects: await getMySubjects(req.user.userId) });
};