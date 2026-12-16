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

const attendedPercent = (present: number, late: number, total: number): number =>
  total > 0 ? Math.round(((present + late) / total) * 1000) / 10 : 0; // late counts as attended

const countStatus = (records: { status: AttendanceStatus }[], status: AttendanceStatus): number =>
  records.filter((r) => r.status === status).length;

export const getDaySummary = async (date: string) => {
  const [classes, pages, counts] = await Promise.all([
    SchoolClass.find().select('grade').sort({ grade: 1 }).lean(),
    Attendance.find({ date, subject: null }).select('schoolClass records').lean(),
    Student.aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: { isDeleted: false } },
      { $group: { _id: '$schoolClass', count: { $sum: 1 } } },
    ]),
  ]);

  const studentCount = new Map(counts.map((c) => [String(c._id), c.count]));
  const pageByClass = new Map(pages.map((p) => [String(p.schoolClass), p]));

  const rows = classes.map((c) => {
    const page = pageByClass.get(String(c._id));
    const present = page ? countStatus(page.records, 'present') : 0;
    const absent = page ? countStatus(page.records, 'absent') : 0;
    const late = page ? countStatus(page.records, 'late') : 0;
    return {
      _id: String(c._id),
      grade: c.grade,
      students: studentCount.get(String(c._id)) ?? 0,
      marked: Boolean(page),
      present,
      absent,
      late,
      percentage: attendedPercent(present, late, present + absent + late),
    };
  });

  const present = rows.reduce((sum, r) => sum + r.present, 0);
  const absent = rows.reduce((sum, r) => sum + r.absent, 0);
  const late = rows.reduce((sum, r) => sum + r.late, 0);

  return {
    date,
    classes: rows,
    totals: {
      present,
      absent,
      late,
      classesMarked: rows.filter((r) => r.marked).length,
      classesTotal: rows.length,
      percentage: attendedPercent(present, late, present + absent + late),
    },
  };
};

export const getClassReport = async (classId: string, from: string, to: string) => {
  const schoolClass = await SchoolClass.findById(classId).select('grade').lean();
  if (!schoolClass) throw new ApiError(404, 'Class not found');

  const [students, pages] = await Promise.all([
    Student.find({ schoolClass: classId, isDeleted: false })
      .select('name admissionNumber')
      .sort({ name: 1 })
      .lean(),
    Attendance.find({ schoolClass: classId, subject: null, date: { $gte: from, $lte: to } })
      .sort({ date: 1 })
      .lean(),
  ]);

  const tally = new Map<string, { present: number; absent: number; late: number }>();
  students.forEach((s) => tally.set(String(s._id), { present: 0, absent: 0, late: 0 }));

  pages.forEach((page) => {
    page.records.forEach((r) => {
      const entry = tally.get(String(r.student));
      if (entry) entry[r.status] += 1; // students who left the class are skipped
    });
  });

  const rows = students.map((s) => {
    const t = tally.get(String(s._id)) ?? { present: 0, absent: 0, late: 0 };
    const total = t.present + t.absent + t.late;
    return {
      _id: String(s._id),
      name: s.name,
      admissionNumber: s.admissionNumber,
      ...t,
      total,
      percentage: attendedPercent(t.present, t.late, total),
    };
  });

  const days = pages.map((p) => ({
    date: p.date,
    present: countStatus(p.records, 'present'),
    absent: countStatus(p.records, 'absent'),
    late: countStatus(p.records, 'late'),
  }));

  const averagePercentage = rows.length
    ? Math.round((rows.reduce((sum, r) => sum + r.percentage, 0) / rows.length) * 10) / 10
    : 0;

  return {
    grade: schoolClass.grade,
    from,
    to,
    days,
    students: rows,
    summary: { daysMarked: days.length, averagePercentage },
  };
};