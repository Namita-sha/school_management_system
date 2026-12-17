import { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { isValidId, isValidDate, optionalId, optionalDate } from '../utils/validate';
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
import {
  assertCanViewClass,
  assertTeachesInClass,
  assertCanViewStudent,
  assertCanMarkAttendance,
} from '../services/teacherPortal.service';

export const markAttendance = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const { schoolClass, subject, date, records } = req.body ?? {};

  if (!isValidId(schoolClass)) throw new ApiError(400, 'A valid schoolClass id is required');
  const subjectId = optionalId(subject ?? undefined, 'subject');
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

  await assertCanMarkAttendance(req.user, schoolClass, subjectId);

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
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const schoolClass = String(req.params.classId);
  if (!isValidId(schoolClass)) throw new ApiError(400, 'classId is not valid');
  await assertTeachesInClass(req.user, schoolClass);

  const date = req.query.date;
  if (!isValidDate(date)) throw new ApiError(400, 'date query must look like YYYY-MM-DD');
  const subjectId = optionalId(req.query.subject, 'subject');

  const attendance = await getAttendanceByClassAndDate(schoolClass, date, subjectId);
  if (!attendance) throw new ApiError(404, 'No attendance marked for this day');
  res.json({ attendance });
};

export const getStudentAttendance = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const studentId = String(req.params.studentId);
  if (!isValidId(studentId)) throw new ApiError(400, 'studentId is not valid');
  await assertCanViewStudent(req.user, studentId);

  const from = optionalDate(req.query.from, 'from');
  const to = optionalDate(req.query.to, 'to');
  if (from && to && from > to) throw new ApiError(400, 'from must not be after to');

  const result = await getAttendanceByStudent(studentId, from, to);
  res.json(result);
};

export const getMyAttendanceRecords = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const from = optionalDate(req.query.from, 'from');
  const to = optionalDate(req.query.to, 'to');
  if (from && to && from > to) throw new ApiError(400, 'from must not be after to');

  const result = await getMyAttendance(req.user.userId, from, to);
  res.json(result);
};

export const getRoster = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const schoolClass = String(req.params.classId);
  if (!isValidId(schoolClass)) throw new ApiError(400, 'classId is not valid');
  await assertTeachesInClass(req.user, schoolClass);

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