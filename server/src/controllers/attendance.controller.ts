import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError';
import { ATTENDANCE_STATUSES, AttendanceStatus } from '../models/Attendance';
import {
  saveAttendance,
  getAttendanceByClassAndDate,
  getAttendanceByStudent,
  getMyAttendance,
  getClassRoster,
  getDaySummary,
  getClassReport,
  AttendanceRecordInput,
} from '../services/attendance.service';
import { assertCanViewClass } from '../services/teacherPortal.service';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidId = (value: unknown): value is string =>
  typeof value === 'string' && mongoose.isValidObjectId(value);

const isValidDate = (value: unknown): value is string =>
  typeof value === 'string' && DATE_REGEX.test(value) && !Number.isNaN(Date.parse(value));

const readOptionalId = (value: unknown, field: string): string | undefined => {
  if (value === undefined) return undefined;
  if (!isValidId(value)) throw new ApiError(400, `${field} is not a valid id`);
  return value;
};

const readOptionalDate = (value: unknown, field: string): string | undefined => {
  if (value === undefined) return undefined;
  if (!isValidDate(value)) throw new ApiError(400, `${field} must look like YYYY-MM-DD`);
  return value;
};

export const markAttendance = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const { schoolClass, subject, date, records } = req.body ?? {};

  if (!isValidId(schoolClass)) throw new ApiError(400, 'A valid schoolClass id is required');
  const subjectId = readOptionalId(subject ?? undefined, 'subject');
  if (!isValidDate(date)) throw new ApiError(400, 'date must look like YYYY-MM-DD');
  if (!Array.isArray(records) || records.length === 0) {
    throw new ApiError(400, 'records must be a non-empty list');
  }

  const cleanRecords: AttendanceRecordInput[] = records.map(
    (r: { student?: unknown; status?: unknown } | null) => {
      if (!r || !isValidId(r.student)) {
        throw new ApiError(400, 'Every record needs a valid student id');
      }
      if (
        typeof r.status !== 'string' ||
        !(ATTENDANCE_STATUSES as readonly string[]).includes(r.status)
      ) {
        throw new ApiError(400, 'status must be present, absent or late');
      }
      return { student: r.student, status: r.status as AttendanceStatus };
    }
  );

  const attendance = await saveAttendance({
    schoolClass,
    subject: subjectId,
    date,
    records: cleanRecords,
    markedBy: req.user.userId,
  });
  res.json({ attendance });
};

export const getClassAttendance = async (req: Request, res: Response): Promise<void> => {
  const schoolClass = String(req.params.classId);
  if (!isValidId(schoolClass)) throw new ApiError(400, 'classId is not valid');

  const date = req.query.date;
  if (!isValidDate(date)) throw new ApiError(400, 'date query must look like YYYY-MM-DD');
  const subjectId = readOptionalId(req.query.subject, 'subject');

  const attendance = await getAttendanceByClassAndDate(schoolClass, date, subjectId);
  if (!attendance) throw new ApiError(404, 'No attendance marked for this day');
  res.json({ attendance });
};

export const getStudentAttendance = async (req: Request, res: Response): Promise<void> => {
  const studentId = String(req.params.studentId);
  if (!isValidId(studentId)) throw new ApiError(400, 'studentId is not valid');

  const from = readOptionalDate(req.query.from, 'from');
  const to = readOptionalDate(req.query.to, 'to');
  if (from && to && from > to) throw new ApiError(400, 'from must not be after to');

  const result = await getAttendanceByStudent(studentId, from, to);
  res.json(result);
};
export const getMyAttendanceRecords = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const from = readOptionalDate(req.query.from, 'from');
  const to = readOptionalDate(req.query.to, 'to');
  if (from && to && from > to) throw new ApiError(400, 'from must not be after to');

  const result = await getMyAttendance(req.user.userId, from, to);
  res.json(result);
};

export const getRoster = async (req: Request, res: Response): Promise<void> => {
  const schoolClass = String(req.params.classId);
  if (!isValidId(schoolClass)) throw new ApiError(400, 'classId is not valid');

  const students = await getClassRoster(schoolClass);
  res.json({ students });
};
export const getAttendanceSummary = async (req: Request, res: Response): Promise<void> => {
  const date = req.query.date;
  if (!isValidDate(date)) throw new ApiError(400, 'date query must look like YYYY-MM-DD');
  res.json(await getDaySummary(date));
};

export const getClassAttendanceReport = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const classId = String(req.params.classId);
  if (!isValidId(classId)) throw new ApiError(400, 'classId is not valid');
  await assertCanViewClass(req.user, classId);

  const from = req.query.from;
  const to = req.query.to;
  if (!isValidDate(from) || !isValidDate(to)) {
    throw new ApiError(400, 'from and to must look like YYYY-MM-DD');
  }
  if (from > to) throw new ApiError(400, 'from must not be after to');

  res.json(await getClassReport(classId, from, to));
};