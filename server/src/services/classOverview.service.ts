import mongoose, { Types } from 'mongoose';
import { SchoolClass } from '../models/Class';
import { Teacher } from '../models/Teacher';
import { Student } from '../models/Student';
import { Subject } from '../models/Subject';
import { ApiError } from '../utils/ApiError';
import { getNamesByUserIds } from '../utils/profileNames';

type CountRow = { _id: Types.ObjectId; count: number };

export const getClassOverview = async () => {
  const [classes, teachers, studentCounts, subjectCounts] = await Promise.all([
    SchoolClass.find().select('grade classTeacher').sort({ grade: 1 }).lean(),
    Teacher.find({ isDeleted: false }).select('name employeeId').sort({ name: 1 }).lean(),
    Student.aggregate<CountRow>([
      { $match: { isDeleted: false } },
      { $group: { _id: '$schoolClass', count: { $sum: 1 } } },
    ]),
    Subject.aggregate<CountRow>([
      { $match: { isActive: true } },
      { $group: { _id: '$schoolClass', count: { $sum: 1 } } },
    ]),
  ]);

  const studentsBy = new Map(studentCounts.map((c) => [String(c._id), c.count]));
  const subjectsBy = new Map(subjectCounts.map((c) => [String(c._id), c.count]));
  const teacherName = new Map(teachers.map((t) => [String(t._id), t.name]));

  return {
    classes: classes.map((c) => ({
      _id: String(c._id),
      grade: c.grade,
      classTeacher: c.classTeacher
        ? { _id: String(c.classTeacher), name: teacherName.get(String(c.classTeacher)) ?? 'Unknown' }
        : null,
      students: studentsBy.get(String(c._id)) ?? 0,
      subjects: subjectsBy.get(String(c._id)) ?? 0,
    })),
    teachers: teachers.map((t) => ({ _id: String(t._id), name: t.name, employeeId: t.employeeId })),
  };
};

interface PopulatedSubject {
  _id: Types.ObjectId;
  name: string;
  code: string;
  teacher: { _id: Types.ObjectId; uid: string } | null;
}

export const getClassDetail = async (classId: string) => {
  if (!mongoose.isValidObjectId(classId)) throw new ApiError(404, 'Class not found');
  const schoolClass = await SchoolClass.findById(classId).select('grade classTeacher').lean();
  if (!schoolClass) throw new ApiError(404, 'Class not found');

  const [classTeacher, students, subjectDocs] = await Promise.all([
    schoolClass.classTeacher
      ? Teacher.findById(schoolClass.classTeacher).select('name employeeId').lean()
      : Promise.resolve(null),
    Student.find({ schoolClass: classId, isDeleted: false })
      .select('name admissionNumber guardianName phone')
      .sort({ name: 1 })
      .lean(),
    Subject.find({ schoolClass: classId, isActive: true })
      .populate('teacher', 'uid')
      .sort({ name: 1 })
      .lean(),
  ]);

  const subjects = subjectDocs as unknown as PopulatedSubject[];
  const names = await getNamesByUserIds(subjects.flatMap((s) => (s.teacher ? [s.teacher._id] : [])));

  return {
    _id: String(schoolClass._id),
    grade: schoolClass.grade,
    classTeacher: classTeacher
      ? { _id: String(classTeacher._id), name: classTeacher.name, employeeId: classTeacher.employeeId }
      : null,
    students: students.map((s) => ({
      _id: String(s._id),
      name: s.name,
      admissionNumber: s.admissionNumber,
      guardianName: s.guardianName,
      phone: s.phone,
    })),
    subjects: subjects.map((s) => ({
      _id: String(s._id),
      name: s.name,
      code: s.code,
      teacher: s.teacher ? (names.get(String(s.teacher._id)) ?? s.teacher.uid) : null,
    })),
  };
};

export const assignClassTeacher = async (classId: string, teacherId: string | null) => {
  if (!mongoose.isValidObjectId(classId)) throw new ApiError(404, 'Class not found');
  if (teacherId !== null && !(await Teacher.exists({ _id: teacherId, isDeleted: false }))) {
    throw new ApiError(404, 'Teacher not found');
  }
  const updated = await SchoolClass.findByIdAndUpdate(
    classId,
    { classTeacher: teacherId ? new Types.ObjectId(teacherId) : null },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Class not found');
};