import mongoose, { Types } from 'mongoose';
import { Mark } from '../models/Mark';
import { Student } from '../models/Student';
import { Subject } from '../models/Subject';
import { UserRole } from '../models/User';
import { ApiError } from '../utils/ApiError';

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