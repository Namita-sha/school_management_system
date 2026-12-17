import { Types } from 'mongoose';
import { isValidId } from '../utils/validate';
import { AttendanceStatus } from '../models/Attendance';
import { Holiday } from '../models/Holiday';
import { Teacher } from '../models/Teacher';
import { ITeacherAttendanceRecord, TeacherAttendance } from '../models/TeacherAttendance';
import { ApiError } from '../utils/ApiError';

export interface TeacherRecordInput {
  teacher: string;
  status: AttendanceStatus;
}

export interface SaveTeacherAttendanceInput {
  date: string;
  records: TeacherRecordInput[];
  markedBy: string;
}

const pad = (n: number): string => String(n).padStart(2, '0');

const todayString = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const attendedPercent = (present: number, late: number, total: number): number =>
  total > 0 ? Math.round(((present + late) / total) * 1000) / 10 : 0; 

export const saveTeacherAttendance = async (input: SaveTeacherAttendanceInput) => {
  const { date, records, markedBy } = input;

  if (date > todayString()) {
    throw new ApiError(400, 'Attendance cannot be marked for a future date');
  }

  const dayStart = new Date(`${date}T00:00:00.000Z`);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  if (await Holiday.exists({ date: { $gte: dayStart, $lt: dayEnd } })) {
    throw new ApiError(400, 'Attendance cannot be marked on a holiday');
  }

  const teacherIds = records.map((r) => r.teacher);
  if (new Set(teacherIds).size !== teacherIds.length) {
    throw new ApiError(400, 'A teacher appears more than once in records');
  }
  const matching = await Teacher.countDocuments({ _id: { $in: teacherIds }, isDeleted: false });
  if (matching !== teacherIds.length) {
    throw new ApiError(400, 'Every record must belong to an active teacher');
  }

  const recordDocs: ITeacherAttendanceRecord[] = records.map((r) => ({
    teacher: new Types.ObjectId(r.teacher),
    status: r.status,
  }));

  return TeacherAttendance.findOneAndUpdate(
    { date },
    { $set: { records: recordDocs, markedBy: new Types.ObjectId(markedBy) } },
    { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
};

export const getTeacherRoster = async () => {
  return Teacher.find({ isDeleted: false })
    .select('name employeeId department')
    .sort({ name: 1 });
};

// One call for both the Mark tab (to pre-fill) and the Day view.
export const getTeacherAttendanceByDate = async (date: string) => {
  const [teachers, page] = await Promise.all([
    Teacher.find({ isDeleted: false })
      .select('name employeeId department')
      .sort({ name: 1 })
      .lean(),
    TeacherAttendance.findOne({ date }).lean(),
  ]);

  const statusOf = new Map<string, AttendanceStatus>(
    (page?.records ?? []).map((r) => [String(r.teacher), r.status])
  );

  const rows = teachers.map((t) => ({
    _id: String(t._id),
    name: t.name,
    employeeId: t.employeeId,
    department: t.department,
    status: statusOf.get(String(t._id)) ?? null,
  }));

  const count = (status: AttendanceStatus) => rows.filter((r) => r.status === status).length;
  const present = count('present');
  const absent = count('absent');
  const late = count('late');

  return {
    date,
    marked: Boolean(page),
    teachers: rows,
    totals: {
      teachers: rows.length,
      present,
      absent,
      late,
      notMarked: rows.filter((r) => r.status === null).length,
      percentage: attendedPercent(present, late, present + absent + late),
    },
  };
};

export const getAttendanceByTeacher = async (teacherId: string, from?: string, to?: string) => {
  const teacher = isValidId(teacherId)
    ? await Teacher.findById(teacherId).select('name employeeId department').lean()
    : null;
  if (!teacher) throw new ApiError(404, 'Teacher not found');

  const filter: Record<string, unknown> = {
    'records.teacher': new Types.ObjectId(teacherId),
  };
  if (from || to) {
    filter.date = {
      ...(from ? { $gte: from } : {}),
      ...(to ? { $lte: to } : {}),
    };
  }

  const pages = await TeacherAttendance.find(filter).sort({ date: -1 }).lean();

  const days = pages.flatMap((page) => {
    const record = page.records.find((r) => r.teacher.toString() === teacherId);
    return record ? [{ date: page.date, status: record.status }] : [];
  });

  const present = days.filter((d) => d.status === 'present').length;
  const absent = days.filter((d) => d.status === 'absent').length;
  const late = days.filter((d) => d.status === 'late').length;

  const summary = {
    total: days.length,
    present,
    absent,
    late,
    percentage: attendedPercent(present, late, days.length),
  };

  return {
    teacher: {
      _id: String(teacher._id),
      name: teacher.name,
      employeeId: teacher.employeeId,
      department: teacher.department,
    },
    summary,
    days,
  };
};

export const getMyTeacherAttendance = async (userId: string, from?: string, to?: string) => {
  const teacher = await Teacher.findOne({ user: userId, isDeleted: false }).select('_id');
  if (!teacher) throw new ApiError(404, 'Teacher profile not found');
  return getAttendanceByTeacher(String(teacher._id), from, to);
};