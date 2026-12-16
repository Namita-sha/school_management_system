import { Types } from 'mongoose';
import { Teacher } from '../models/Teacher';
import { SchoolClass } from '../models/Class';
import { Student } from '../models/Student';
import { Subject } from '../models/Subject';
import { UserRole } from '../models/User';
import { ApiError } from '../utils/ApiError';

const getTeacherProfile = async (userId: string) => {
  const teacher = await Teacher.findOne({ user: userId, isDeleted: false })
    .select('name employeeId department')
    .lean();
  if (!teacher) throw new ApiError(404, 'Teacher profile not found');
  return teacher;
};

// Classes where this teacher is the class teacher
const getMyClassDocs = async (userId: string) => {
  const teacher = await getTeacherProfile(userId);
  const classes = await SchoolClass.find({ classTeacher: teacher._id })
    .select('grade')
    .sort({ grade: 1 })
    .lean();
  return { teacher, classes };
};

export const assertCanViewClass = async (
  user: { userId: string; role: UserRole },
  classId: string
): Promise<void> => {
  if (user.role === 'principal') return;
  const { classes } = await getMyClassDocs(user.userId);
  if (!classes.some((c) => String(c._id) === classId)) {
    throw new ApiError(403, 'You are not the class teacher of this class');
  }
};

const countStudentsByClass = async (classIds: Types.ObjectId[]) => {
  const counts = await Student.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { schoolClass: { $in: classIds }, isDeleted: false } },
    { $group: { _id: '$schoolClass', count: { $sum: 1 } } },
  ]);
  return new Map(counts.map((c) => [String(c._id), c.count]));
};

export const getMyClasses = async (userId: string) => {
  const { teacher, classes } = await getMyClassDocs(userId);
  const counts = await countStudentsByClass(classes.map((c) => c._id));

  return {
    teacher: { name: teacher.name, employeeId: teacher.employeeId, department: teacher.department },
    classes: classes.map((c) => ({
      _id: String(c._id),
      grade: c.grade,
      students: counts.get(String(c._id)) ?? 0,
    })),
  };
};

export const getMyStudents = async (userId: string) => {
  const { classes } = await getMyClassDocs(userId);

  const students = await Student.find({
    schoolClass: { $in: classes.map((c) => c._id) },
    isDeleted: false,
  })
    .select('name admissionNumber guardianName phone schoolClass')
    .populate('schoolClass', 'grade')
    .sort({ name: 1 })
    .lean();

  return students;
};

interface PopulatedSubject {
  _id: Types.ObjectId;
  name: string;
  code: string;
  schoolClass: { _id: Types.ObjectId; grade: number } | null;
}

export const getMySubjects = async (userId: string) => {
  const subjects = (await Subject.find({ teacher: userId, isActive: true })
    .populate('schoolClass', 'grade')
    .lean()) as unknown as PopulatedSubject[];

  const classIds = subjects.flatMap((s) => (s.schoolClass ? [s.schoolClass._id] : []));
  const counts = await countStudentsByClass(classIds);

  return subjects
    .map((s) => ({
      _id: String(s._id),
      name: s.name,
      code: s.code,
      schoolClass: s.schoolClass ? { _id: String(s.schoolClass._id), grade: s.schoolClass.grade } : null,
      students: s.schoolClass ? (counts.get(String(s.schoolClass._id)) ?? 0) : 0,
    }))
    .sort((a, b) => (a.schoolClass?.grade ?? 0) - (b.schoolClass?.grade ?? 0) || a.name.localeCompare(b.name));
};