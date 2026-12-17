import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError';
import { ATTENDANCE_STATUSES, AttendanceStatus } from '../models/Attendance';
import {
  saveTeacherAttendance,
  getTeacherRoster,
  getTeacherAttendanceByDate,
  getAttendanceByTeacher,
  getMyTeacherAttendance,
  TeacherRecordInput,
} from '../services/teacherAttendance.service';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidId = (value: unknown): value is string =>
  typeof value === 'string' && mongoose.isValidObjectId(value);

const isValidDate = (value: unknown): value is string =>
  typeof value === 'string' && DATE_REGEX.test(value) && !Number.isNaN(Date.parse(value));

const readOptionalDate = (value: unknown, field: string): string | undefined => {
  if (value === undefined) return undefined;
  if (!isValidDate(value)) throw new ApiError(400, `${field} must look like YYYY-MM-DD`);
  return value;
};

export const markTeacherAttendance = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const { date, records } = req.body ?? {};

  if (!isValidDate(date)) throw new ApiError(400, 'date must look like YYYY-MM-DD');
  if (!Array.isArray(records) || records.length === 0) {
    throw new ApiError(400, 'records must be a non-empty list');
  }

  const cleanRecords: TeacherRecordInput[] = records.map(
    (r: { teacher?: unknown; status?: unknown } | null) => {
      if (!r || !isValidId(r.teacher)) {
        throw new ApiError(400, 'Every record needs a valid teacher id');
      }
      if (
        typeof r.status !== 'string' ||
        !(ATTENDANCE_STATUSES as readonly string[]).includes(r.status)
      ) {
        throw new ApiError(400, 'status must be present, absent or late');
      }
      return { teacher: r.teacher, status: r.status as AttendanceStatus };
    }
  );

  const attendance = await saveTeacherAttendance({
    date,
    records: cleanRecords,
    markedBy: req.user.userId,
  });
  res.json({ attendance });
};

export const getTeacherRosterList = async (_req: Request, res: Response): Promise<void> => {
  const teachers = await getTeacherRoster();
  res.json({ teachers });
};

export const getTeacherAttendanceForDate = async (req: Request, res: Response): Promise<void> => {
  const date = req.query.date;
  if (!isValidDate(date)) throw new ApiError(400, 'date query must look like YYYY-MM-DD');
  res.json(await getTeacherAttendanceByDate(date));
};

export const getTeacherAttendanceForTeacher = async (req: Request, res: Response): Promise<void> => {
  const teacherId = String(req.params.teacherId);
  if (!isValidId(teacherId)) throw new ApiError(400, 'teacherId is not valid');

  const from = readOptionalDate(req.query.from, 'from');
  const to = readOptionalDate(req.query.to, 'to');
  if (from && to && from > to) throw new ApiError(400, 'from must not be after to');

  res.json(await getAttendanceByTeacher(teacherId, from, to));
};

export const getMyTeacherAttendanceRecords = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const from = readOptionalDate(req.query.from, 'from');
  const to = readOptionalDate(req.query.to, 'to');
  if (from && to && from > to) throw new ApiError(400, 'from must not be after to');

  res.json(await getMyTeacherAttendance(req.user.userId, from, to));
};