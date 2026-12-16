import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError';
import { assignClassTeacher, getClassDetail, getClassOverview } from '../services/classOverview.service';

export const overview = async (_req: Request, res: Response): Promise<void> => {
  res.json(await getClassOverview());
};

export const detail = async (req: Request, res: Response): Promise<void> => {
  res.json(await getClassDetail(String(req.params.classId)));
};

export const setClassTeacher = async (req: Request, res: Response): Promise<void> => {
  const teacher = req.body?.teacher;
  if (teacher !== null && !(typeof teacher === 'string' && mongoose.isValidObjectId(teacher))) {
    throw new ApiError(400, 'teacher must be a valid id or null');
  }
  await assignClassTeacher(String(req.params.classId), teacher);
  res.json({ message: 'Class teacher updated' });
};