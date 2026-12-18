import { Types } from 'mongoose';
import { Leave, LeaveStatus } from '../models/Leave';
import { ApiError } from '../utils/ApiError';
import { getNamesByUserIds } from '../utils/profileNames';
import { UserRole } from '../models/User';
import { Student } from '../models/Student';
import { isValidDate } from '../utils/validate';
import { getClassTeacherClassIds } from './teacherPortal.service';
export interface LeaveInput {

  fromDate: string; // YYYY-MM-DD
  toDate: string;
  reason: string;
}

const toDate = (value: string): Date => {
  if (!isValidDate(value)) throw new ApiError(400, 'dates must be real dates in YYYY-MM-DD format');
  return new Date(`${value}T00:00:00.000Z`);
};

const todayUtc = (): Date => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
};

export const applyLeave = async (
  applicantId: string,
  role: 'student' | 'teacher',
  input: LeaveInput
) => {
  const fromDate = toDate(input.fromDate);
  const toDateValue = toDate(input.toDate);

  if (toDateValue < fromDate) throw new ApiError(400, 'toDate cannot be before fromDate');
  if (fromDate < todayUtc()) throw new ApiError(400, 'fromDate cannot be in the past');

  const applicant = new Types.ObjectId(applicantId);

  const overlap = await Leave.findOne({
    applicant,
    status: { $in: ['pending', 'approved'] },
    fromDate: { $lte: toDateValue },
    toDate: { $gte: fromDate },
  });
  if (overlap) {
    throw new ApiError(409, 'You already have a pending or approved leave on these dates');
  }

  return Leave.create({
    applicant,
    applicantRole: role,
    fromDate,
    toDate: toDateValue,
    reason: input.reason,
  });
};

export const listMyLeaves = async (applicantId: string) => {
  return Leave.find({ applicant: new Types.ObjectId(applicantId) }).sort({ fromDate: -1 });
};

export const cancelLeave = async (id: string, applicantId: string) => {
  const leave = await Leave.findById(id);
  if (!leave || leave.applicant.toString() !== applicantId) {
    throw new ApiError(404, 'Leave not found');
  }
  if (leave.status !== 'pending') {
    throw new ApiError(409, 'Only a pending leave can be cancelled');
  }
  await leave.deleteOne();
};

export const listAllLeaves = async (
  user: { userId: string; role: UserRole },
  status?: LeaveStatus,
  classId?: string
) => {
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  // a teacher only sees student leaves of the class they are class teacher of
  let allowedClassIds: string[] | null = null;
  if (user.role === 'teacher') {
    allowedClassIds = await getClassTeacherClassIds(user.userId);
    if (classId && !allowedClassIds.includes(classId)) {
      throw new ApiError(403, 'You are not the class teacher of this class');
    }
  }

  const classIds = classId ? [classId] : allowedClassIds;
  if (classIds) {
    const classStudents = await Student.find({ schoolClass: { $in: classIds }, isDeleted: false })
      .select('user')
      .lean();
    filter.applicantRole = 'student';
    filter.applicant = { $in: classStudents.map((s) => s.user) };
  }

  const docs = await Leave.find(filter)
    .sort({ createdAt: -1 })
    .populate('applicant', 'uid')
    .lean();

  type PopulatedApplicant = { _id: Types.ObjectId; uid: string };
  const applicantOf = (l: (typeof docs)[number]) => l.applicant as unknown as PopulatedApplicant | null;

  const ids = docs.map((l) => applicantOf(l)?._id).filter((id): id is Types.ObjectId => Boolean(id));
  const names = await getNamesByUserIds(ids);

  // class of each student applicant, so the page can show it
  const studentRows = await Student.find({ user: { $in: ids } })
    .select('user schoolClass')
    .populate('schoolClass', 'grade')
    .lean();
  const gradeOf = new Map(
    studentRows.map((s) => [String(s.user), (s.schoolClass as unknown as { grade: number } | null)?.grade ?? null])
  );

  return docs.map((l) => {
    const a = applicantOf(l);
    return {
      ...l,
      applicant: a ? { ...a, name: names.get(String(a._id)) } : null,
      classGrade: a ? (gradeOf.get(String(a._id)) ?? null) : null,
    };
  });
};

export const decideLeave = async (
  id: string,
  reviewer: { userId: string; role: UserRole },
  decision: 'approved' | 'rejected',
  note: string
) => {
  if (decision === 'rejected' && !note) {
    throw new ApiError(400, 'A note is required when rejecting a leave');
  }

  const leave = await Leave.findById(id);
  if (!leave) throw new ApiError(404, 'Leave not found');

  // a teacher may decide only a student leave from the class they are class teacher of
  if (reviewer.role === 'teacher') {
    if (leave.applicantRole !== 'student') {
      throw new ApiError(403, 'Teachers can decide only student leaves');
    }
    const student = await Student.findOne({ user: leave.applicant }).select('schoolClass').lean();
    const myClassIds = await getClassTeacherClassIds(reviewer.userId);
    if (!student || !myClassIds.includes(String(student.schoolClass))) {
      throw new ApiError(403, 'This student is not in your class');
    }
  }

  if (leave.status !== 'pending') {
    throw new ApiError(409, 'This leave has already been decided');
  }

  leave.status = decision;
  leave.reviewedBy = new Types.ObjectId(reviewer.userId);
  leave.reviewNote = note;
  leave.reviewedAt = new Date();
  await leave.save();
  return leave;
};