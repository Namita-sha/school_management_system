import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError';
import {
  listHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday,
  HolidayInput,
} from '../services/holiday.service';

const isFilledText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

// checks the body and returns clean values
const readBody = (body: unknown): HolidayInput => {
  const { title, date, description } = (body ?? {}) as Record<string, unknown>;
  if (!isFilledText(title)) throw new ApiError(400, 'title is required');
  if (!isFilledText(date)) throw new ApiError(400, 'date is required');
  if (description !== undefined && typeof description !== 'string') {
    throw new ApiError(400, 'description must be text');
  }
  return { title: title.trim(), date: date.trim(), description: description?.trim() };
};

const readId = (value: unknown): string => {
  const id = String(value);
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'id is not valid');
  return id;
};

export const getHolidays = async (req: Request, res: Response): Promise<void> => {
  const year = req.query.year ? Number(req.query.year) : undefined;
  if (year !== undefined && !Number.isInteger(year)) throw new ApiError(400, 'year must be a number');

  const holidays = await listHolidays(year);
  res.json({ holidays });
};

export const addHoliday = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const holiday = await createHoliday(readBody(req.body), req.user.userId);
  res.status(201).json({ holiday });
};

export const editHoliday = async (req: Request, res: Response): Promise<void> => {
  const holiday = await updateHoliday(readId(req.params.id), readBody(req.body));
  res.json({ holiday });
};

export const removeHoliday = async (req: Request, res: Response): Promise<void> => {
  await deleteHoliday(readId(req.params.id));
  res.json({ message: 'Holiday deleted' });
};
