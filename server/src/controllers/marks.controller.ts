import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError';
import {
  saveMarks,
  getMarksBySubjectAndExam,
  getMarksByStudent,
  getMyMarks,
  listMarks,
  listExamNames,
  getClassResults,
  updateMark as updateMarkRow,
  deleteMark as deleteMarkRow,
  MarkRecordInput,
} from '../services/marks.service';
import { assertCanViewClass } from '../services/teacherPortal.service';


const isValidId = (value: unknown): value is string =>
  typeof value === 'string' && mongoose.isValidObjectId(value);

const isFilledText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export const enterMarks = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const { subject, examName, maxMarks, records } = req.body ?? {};

  if (!isValidId(subject)) throw new ApiError(400, 'A valid subject id is required');
  if (!isFilledText(examName)) throw new ApiError(400, 'examName is required');
  if (!isNumber(maxMarks) || maxMarks < 1) {
    throw new ApiError(400, 'maxMarks must be a number of at least 1');
  }
  if (!Array.isArray(records) || records.length === 0) {
    throw new ApiError(400, 'records must be a non-empty list');
  }

  const cleanRecords: MarkRecordInput[] = records.map(
    (r: { student?: unknown; marksObtained?: unknown } | null) => {
      if (!r || !isValidId(r.student)) {
        throw new ApiError(400, 'Every record needs a valid student id');
      }
      if (!isNumber(r.marksObtained) || r.marksObtained < 0) {
        throw new ApiError(400, 'marksObtained must be a number, 0 or more');
      }
      return { student: r.student, marksObtained: r.marksObtained };
    }
  );

  const marks = await saveMarks({
    subject,
    examName: examName.trim(),
    maxMarks,
    records: cleanRecords,
    markedBy: req.user.userId,
    markerRole: req.user.role,
  });
  res.json({ marks });
};

export const getSubjectMarks = async (req: Request, res: Response): Promise<void> => {
  const subjectId = String(req.params.subjectId);
  if (!isValidId(subjectId)) throw new ApiError(400, 'subjectId is not valid');

  const examName = req.query.examName;
  if (!isFilledText(examName)) throw new ApiError(400, 'examName query is required');

  const marks = await getMarksBySubjectAndExam(subjectId, examName.trim());
  res.json({ marks });
};

export const getStudentMarks = async (req: Request, res: Response): Promise<void> => {
  const studentId = String(req.params.studentId);
  if (!isValidId(studentId)) throw new ApiError(400, 'studentId is not valid');

  const result = await getMarksByStudent(studentId);
  res.json(result);
};

export const getMyMarksRecords = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const result = await getMyMarks(req.user.userId);
  res.json(result);
};
const optionalId = (value: unknown, label: string): string | undefined => {
  if (value === undefined || value === '') return undefined;
  if (!isValidId(value)) throw new ApiError(400, `${label} is not valid`);
  return value;
};

export const getAllMarks = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const examName =
    typeof req.query.examName === 'string' && req.query.examName.trim()
      ? req.query.examName.trim()
      : undefined;

  const marks = await listMarks({
    schoolClass: optionalId(req.query.schoolClass, 'schoolClass'),
    subject: optionalId(req.query.subject, 'subject'),
    examName,
    // a teacher only ever sees the marks they entered themselves
    markedBy: req.user.role === 'teacher' ? req.user.userId : optionalId(req.query.teacher, 'teacher'),
  });
  res.json({ marks });
};
export const getExamNames = async (_req: Request, res: Response): Promise<void> => {
  res.json({ exams: await listExamNames() });
};

export const getExamResults = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const classId = String(req.params.classId);
  if (!isValidId(classId)) throw new ApiError(400, 'classId is not valid');
  await assertCanViewClass(req.user, classId);

  const examName = req.query.examName;
  if (!isFilledText(examName)) throw new ApiError(400, 'examName query is required');

  res.json(await getClassResults(classId, examName.trim()));
};
export const editMark = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const { marksObtained } = req.body ?? {};
  if (!isNumber(marksObtained) || marksObtained < 0) {
    throw new ApiError(400, 'marksObtained must be a number, 0 or more');
  }

  const mark = await updateMarkRow(String(req.params.id), req.user, marksObtained);
  res.json({ mark });
};

export const removeMark = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  await deleteMarkRow(String(req.params.id), req.user);
  res.json({ message: 'Marks entry deleted' });
};