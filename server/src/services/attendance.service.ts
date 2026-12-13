import mongoose, { Types } from 'mongoose';
import { Attendance, AttendanceStatus, IAttendanceRecord } from '../models/Attendance';
import { SchoolClass } from '../models/Class';
import { Student } from '../models/Student';
import { Subject } from '../models/Subject';
import { ApiError } from '../utils/ApiError';

export interface AttendanceRecordInput {
  student: string;
  status: AttendanceStatus;
}

export interface SaveAttendanceInput {
  schoolClass: string;
  subject?: string;
  date: string;
  records: AttendanceRecordInput[];
  markedBy: string;
}

export const saveAttendance = async (input: SaveAttendanceInput) => {
  const { schoolClass, subject, date, records, markedBy } = input;

  if (!(await SchoolClass.exists({ _id: schoolClass }))) {
    throw new ApiError(404, 'Class not found');
  }
  if (subject && !(await Subject.exists({ _id: subject, isActive: true }))) {
    throw new ApiError(404, 'Subject not found');
  }

  const studentIds = records.map((r) => r.student);
  if (new Set(studentIds).size !== studentIds.length) {
    throw new ApiError(400, 'A student appears more than once in records');
  }
  const matching = await Student.countDocuments({
    _id: { $in: studentIds },
    schoolClass,
    isDeleted: false,
  });
  if (matching !== studentIds.length) {
    throw new ApiError(400, 'Every student must be an active student of this class');
  }

  const recordDocs: IAttendanceRecord[] = records.map((r) => ({
    student: new Types.ObjectId(r.student),
    status: r.status,
  }));

  return Attendance.findOneAndUpdate(
    { schoolClass, subject: subject ?? null, date },
    { $set: { records: recordDocs, markedBy: new Types.ObjectId(markedBy) } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
};

export const getAttendanceByClassAndDate = async (
  schoolClass: string,
  date: string,
  subject?: string
) => {
  return Attendance.findOne({ schoolClass, subject: subject ?? null, date })
    .populate('records.student', 'name admissionNumber')
    .populate('subject', 'name code')
    .populate('markedBy', 'uid role');
};

export const getAttendanceByStudent = async (
  studentId: string,
  from?: string,
  to?: string
) => {
  if (!mongoose.isValidObjectId(studentId) || !(await Student.exists({ _id: studentId }))) {
    throw new ApiError(404, 'Student not found');
  }

  const filter: Record<string, unknown> = {
    'records.student': new Types.ObjectId(studentId),
  };
  if (from || to) {
    filter.date = {
      ...(from ? { $gte: from } : {}),
      ...(to ? { $lte: to } : {}),
    };
  }

  const pages = await Attendance.find(filter)
    .sort({ date: -1 })
    .populate('subject', 'name code');

  const days = pages.flatMap((page) => {
    const record = page.records.find((r) => r.student.toString() === studentId);
    return record ? [{ date: page.date, subject: page.subject, status: record.status }] : [];
  });

  const summary = {
    total: days.length,
    present: days.filter((d) => d.status === 'present').length,
    absent: days.filter((d) => d.status === 'absent').length,
    late: days.filter((d) => d.status === 'late').length,
  };

  return { summary, days };
};
export const getMyAttendance = async (userId: string, from?: string, to?: string) => {
  const student = await Student.findOne({ user: userId, isDeleted: false }).select('_id');
  if (!student) throw new ApiError(404, 'Student profile not found');
  return getAttendanceByStudent(String(student._id), from, to);
};

export const getClassRoster = async (schoolClass: string) => {
  if (!(await SchoolClass.exists({ _id: schoolClass }))) {
    throw new ApiError(404, 'Class not found');
  }
  return Student.find({ schoolClass, isDeleted: false })
    .select('name admissionNumber')
    .sort({ name: 1 });
};