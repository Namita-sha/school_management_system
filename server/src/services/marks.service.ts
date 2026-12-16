import mongoose, { Types } from 'mongoose';
import { Mark } from '../models/Mark';
import { Student } from '../models/Student';
import { Subject } from '../models/Subject';
import { UserRole } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { SchoolClass } from '../models/Class';
import { getNamesByUserIds } from '../utils/profileNames';

export interface MarkRecordInput {
  student: string;
  marksObtained: number;
}

export interface SaveMarksInput {
  subject: string;
  examName: string;
  maxMarks: number;
  records: MarkRecordInput[];
  markedBy: string;
  markerRole: UserRole;
}

const percent = (obtained: number, max: number): number =>
  max > 0 ? Math.round((obtained / max) * 1000) / 10 : 0;

export const getMarksBySubjectAndExam = async (subject: string, examName: string) => {
  return Mark.find({ subject, examName }).populate('student', 'name admissionNumber');
};

export const saveMarks = async (input: SaveMarksInput) => {
  const { subject, examName, maxMarks, records, markedBy, markerRole } = input;

  const subjectDoc = await Subject.findOne({ _id: subject, isActive: true });
  if (!subjectDoc) throw new ApiError(404, 'Subject not found');

  if (
    markerRole === 'teacher' &&
    subjectDoc.teacher &&
    subjectDoc.teacher.toString() !== markedBy
  ) {
    throw new ApiError(403, 'You are not the teacher of this subject');
  }

  const studentIds = records.map((r) => r.student);
  if (new Set(studentIds).size !== studentIds.length) {
    throw new ApiError(400, 'A student appears more than once in records');
  }

  const matching = await Student.countDocuments({
    _id: { $in: studentIds },
    schoolClass: subjectDoc.schoolClass,
    isDeleted: false,
  });
  if (matching !== studentIds.length) {
    throw new ApiError(400, 'Every student must be an active student of this subject\'s class');
  }

  if (records.some((r) => r.marksObtained > maxMarks)) {
    throw new ApiError(400, 'Marks obtained cannot be more than maximum marks');
  }

  await Mark.bulkWrite(
    records.map((r) => ({
      updateOne: {
        filter: { student: new Types.ObjectId(r.student), subject: subjectDoc._id, examName },
        update: {
          $set: {
            schoolClass: subjectDoc.schoolClass,
            maxMarks,
            marksObtained: r.marksObtained,
            markedBy: new Types.ObjectId(markedBy),
          },
        },
        upsert: true,
      },
    }))
  );

  return getMarksBySubjectAndExam(subject, examName);
};

export const getMarksByStudent = async (studentId: string) => {
  if (!mongoose.isValidObjectId(studentId) || !(await Student.exists({ _id: studentId }))) {
    throw new ApiError(404, 'Student not found');
  }

  const rows = await Mark.find({ student: studentId })
    .populate('subject', 'name code')
    .sort({ createdAt: -1 });

  const marks = rows.map((m) => ({
    subject: m.subject,
    examName: m.examName,
    maxMarks: m.maxMarks,
    marksObtained: m.marksObtained,
    percentage: percent(m.marksObtained, m.maxMarks),
  }));

  const totalObtained = marks.reduce((sum, m) => sum + m.marksObtained, 0);
  const totalMax = marks.reduce((sum, m) => sum + m.maxMarks, 0);

  return {
    summary: {
      exams: marks.length,
      totalObtained,
      totalMax,
      percentage: percent(totalObtained, totalMax),
    },
    marks,
  };
};

export const getMyMarks = async (userId: string) => {
  const student = await Student.findOne({ user: userId, isDeleted: false }).select('_id');
  if (!student) throw new ApiError(404, 'Student profile not found');
  return getMarksByStudent(String(student._id));
};

const PASS_PERCENT = 40;

export interface MarksFilter {
  schoolClass?: string;
  subject?: string;
  examName?: string;
  markedBy?: string; 
}

interface PopulatedMarkRow {
  _id: Types.ObjectId;
  student: { _id: Types.ObjectId; name: string; admissionNumber: string } | null;
  schoolClass: { _id: Types.ObjectId; grade: number } | null;
  subject: { _id: Types.ObjectId; name: string; code: string } | null;
  markedBy: { _id: Types.ObjectId; uid: string } | null;
  examName: string;
  maxMarks: number;
  marksObtained: number;
}

export const listMarks = async (filter: MarksFilter) => {
  const query: Record<string, unknown> = {};
  if (filter.schoolClass) query.schoolClass = filter.schoolClass;
  if (filter.subject) query.subject = filter.subject;
  if (filter.examName) query.examName = filter.examName;
  if (filter.markedBy) query.markedBy = filter.markedBy;

  const rows = (await Mark.find(query)
    .populate('student', 'name admissionNumber')
    .populate('schoolClass', 'grade')
    .populate('subject', 'name code')
    .populate('markedBy', 'uid')
    .sort({ examName: 1, createdAt: -1 })
    .limit(1000)
    .lean()) as unknown as PopulatedMarkRow[];

  const names = await getNamesByUserIds(rows.flatMap((r) => (r.markedBy ? [r.markedBy._id] : [])));

  return rows.map((r) => ({
    _id: r._id,
    student: r.student,
    schoolClass: r.schoolClass,
    subject: r.subject,
    examName: r.examName,
    maxMarks: r.maxMarks,
    marksObtained: r.marksObtained,
    percentage: percent(r.marksObtained, r.maxMarks),
    markedBy: r.markedBy
      ? { _id: r.markedBy._id, uid: r.markedBy.uid, name: names.get(String(r.markedBy._id)) }
      : null,
  }));
};

export const listExamNames = async (): Promise<string[]> => {
  const names = (await Mark.distinct('examName')) as string[];
  return names.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
};

interface ResultRow {
  student: { _id: Types.ObjectId; name: string; admissionNumber: string } | null;
  subject: { _id: Types.ObjectId; name: string; code: string } | null;
  maxMarks: number;
  marksObtained: number;
}

export const getClassResults = async (schoolClassId: string, examName: string) => {
  const schoolClass = await SchoolClass.findById(schoolClassId).select('grade').lean();
  if (!schoolClass) throw new ApiError(404, 'Class not found');

  const rows = (await Mark.find({ schoolClass: schoolClassId, examName })
    .populate('student', 'name admissionNumber')
    .populate('subject', 'name code')
    .lean()) as unknown as ResultRow[];

  const subjectMap = new Map<string, { _id: string; name: string; code: string }>();
  const studentMap = new Map<
    string,
    {
      _id: string;
      name: string;
      admissionNumber: string;
      scores: Record<string, { obtained: number; max: number }>;
      totalObtained: number;
      totalMax: number;
    }
  >();

  for (const r of rows) {
    if (!r.student || !r.subject) continue;
    const subjectId = String(r.subject._id);
    const studentId = String(r.student._id);

    subjectMap.set(subjectId, { _id: subjectId, name: r.subject.name, code: r.subject.code });

    let entry = studentMap.get(studentId);
    if (!entry) {
      entry = {
        _id: studentId,
        name: r.student.name,
        admissionNumber: r.student.admissionNumber,
        scores: {},
        totalObtained: 0,
        totalMax: 0,
      };
      studentMap.set(studentId, entry);
    }
    entry.scores[subjectId] = { obtained: r.marksObtained, max: r.maxMarks };
    entry.totalObtained += r.marksObtained;
    entry.totalMax += r.maxMarks;
  }

  const sorted = [...studentMap.values()]
    .map((s) => ({ ...s, percentage: percent(s.totalObtained, s.totalMax) }))
    .sort((a, b) => b.percentage - a.percentage || a.name.localeCompare(b.name));

  let lastPercentage = -1;
  let lastRank = 0;
  const students = sorted.map((s, index) => {
    const rank = s.percentage === lastPercentage ? lastRank : index + 1;
    lastPercentage = s.percentage;
    lastRank = rank;
    return { ...s, rank, result: s.percentage >= PASS_PERCENT ? ('pass' as const) : ('fail' as const) };
  });

  const subjects = [...subjectMap.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((sub) => {
      const scores = students.flatMap((s) => (s.scores[sub._id] ? [s.scores[sub._id]] : []));
      const obtained = scores.reduce((sum, x) => sum + x.obtained, 0);
      const max = scores.reduce((sum, x) => sum + x.max, 0);
      return { ...sub, average: percent(obtained, max) };
    });

  const percentages = students.map((s) => s.percentage);
  const summary = {
    students: students.length,
    classAverage: percentages.length
      ? Math.round((percentages.reduce((a, b) => a + b, 0) / percentages.length) * 10) / 10
      : 0,
    highest: percentages.length ? Math.max(...percentages) : 0,
    lowest: percentages.length ? Math.min(...percentages) : 0,
    passed: students.filter((s) => s.result === 'pass').length,
  };

  return { grade: schoolClass.grade, examName, passPercent: PASS_PERCENT, subjects, students, summary };
};

interface MarkActor {
  userId: string;
  role: UserRole;
}

const loadOwnedMark = async (id: string, actor: MarkActor) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Marks entry not found');
  const mark = await Mark.findById(id);
  if (!mark) throw new ApiError(404, 'Marks entry not found');
  if (actor.role === 'teacher' && mark.markedBy.toString() !== actor.userId) {
    throw new ApiError(403, 'You can only change marks that you entered');
  }
  return mark;
};

export const updateMark = async (id: string, actor: MarkActor, marksObtained: number) => {
  const mark = await loadOwnedMark(id, actor);
  if (marksObtained > mark.maxMarks) {
    throw new ApiError(400, `Marks cannot be more than ${mark.maxMarks}`);
  }
  mark.marksObtained = marksObtained;
  await mark.save();
  return mark;
};

export const deleteMark = async (id: string, actor: MarkActor) => {
  const mark = await loadOwnedMark(id, actor);
  await mark.deleteOne();
};