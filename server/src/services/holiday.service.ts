import { Types } from 'mongoose';
import { Holiday } from '../models/Holiday';
import { ApiError } from '../utils/ApiError';

export interface HolidayInput {
  title: string;
  date: string; // YYYY-MM-DD
  description?: string;
}

// turns "2026-12-25" into a Date, and rejects anything else
const toDate = (value: string): Date => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(400, 'date must be in YYYY-MM-DD format');
  }
  const d = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new ApiError(400, 'date is not valid');
  return d;
};

export const listHolidays = async (year?: number) => {
  const filter = year
    ? { date: { $gte: new Date(Date.UTC(year, 0, 1)), $lt: new Date(Date.UTC(year + 1, 0, 1)) } }
    : {};
  return Holiday.find(filter).sort({ date: 1 });
};

export const createHoliday = async (input: HolidayInput, createdBy: string) => {
  return Holiday.create({
    title: input.title,
    date: toDate(input.date),
    description: input.description ?? '',
    createdBy: new Types.ObjectId(createdBy),
  });
};

export const updateHoliday = async (id: string, input: HolidayInput) => {
  const holiday = await Holiday.findByIdAndUpdate(
    id,
    { title: input.title, date: toDate(input.date), description: input.description ?? '' },
    { new: true, runValidators: true }
  );
  if (!holiday) throw new ApiError(404, 'Holiday not found');
  return holiday;
};

export const deleteHoliday = async (id: string) => {
  const holiday = await Holiday.findByIdAndDelete(id);
  if (!holiday) throw new ApiError(404, 'Holiday not found');
};
