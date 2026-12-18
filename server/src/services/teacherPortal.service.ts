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
export const getClassTeacherClassIds = async (userId: string): Promise<string[]> => {
  const { classes } = await getMyClassDocs(userId);
  return classes.map((c) => String(c._id));
};

const getTeachingClassIds = async (userId: string): Promise<Set<string>> => {
  const [{ classes }, subjects] = await Promise.all([
    getMyClassDocs(userId),
    Subject.find({ teacher: userId, isActive: true }).select('schoolClass').lean(),
  ]);

  const ids = new Set(classes.map((c) => String(c._id)));
  subjects.forEach((s) => {
    if (s.schoolClass) ids.add(String(s.schoolClass));
  });
  return ids;
};

export const assertTeachesInClass = async (
  user: { userId: string; role: UserRole },
  classId: string
): Promise<void> => {
  if (user.role === 'principal') return;
  const ids = await getTeachingClassIds(user.userId);
  if (!ids.has(classId)) throw new ApiError(403, 'You do not teach in this class');
};

export const assertCanViewStudent = async (
  user: { userId: string; role: UserRole },
  studentId: string
): Promise<void> => {
  if (user.role === 'principal') return;
  const student = await Student.findById(studentId).select('schoolClass').lean();
  if (!student) throw new ApiError(404, 'Student not found');
  await assertTeachesInClass(user, String(student.schoolClass));
};

export const assertCanMarkAttendance = async (
  user: { userId: string; role: UserRole },
  classId: string,
  subjectId?: string
): Promise<void> => {
  if (user.role === 'principal') return;

  if (!subjectId) {
    await assertCanViewClass(user, classId);
    return;
  }

  const subject = await Subject.findOne({ _id: subjectId, isActive: true })
    .select('teacher schoolClass')
    .lean();
  if (!subject) throw new ApiError(404, 'Subject not found');
  if (String(subject.teacher) !== user.userId || String(subject.schoolClass) !== classId) {
    throw new ApiError(403, 'You do not teach this subject in this class');
  }
};
export const assertCanViewSubjectMarks = async (
  user: { userId: string; role: UserRole },
  subjectId: string
): Promise<void> => {
  if (user.role === 'principal') return;

  const subject = await Subject.findById(subjectId).select('teacher schoolClass').lean();
  if (!subject) throw new ApiError(404, 'Subject not found');

  if (String(subject.teacher) === user.userId) return;

  const { classes } = await getMyClassDocs(user.userId);
  if (!classes.some((c) => String(c._id) === String(subject.schoolClass))) {
    throw new ApiError(403, 'You do not teach this subject');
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