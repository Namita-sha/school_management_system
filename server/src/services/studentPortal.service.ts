import { Types } from 'mongoose';
import { Student } from '../models/Student';
import { SchoolClass } from '../models/Class';
import { Subject } from '../models/Subject';
import { ApiError } from '../utils/ApiError';
import { getNamesByUserIds } from '../utils/profileNames';

interface PopulatedSubject {
  _id: Types.ObjectId;
  name: string;
  code: string;
  teacher: { _id: Types.ObjectId; uid: string } | null;
}

export const getMyClassSubjects = async (userId: string) => {
  const student = await Student.findOne({ user: userId, isDeleted: false })
    .select('schoolClass')
    .lean();
  if (!student) throw new ApiError(404, 'Student profile not found');

  const schoolClass = await SchoolClass.findById(student.schoolClass).select('grade').lean();

  const subjects = (await Subject.find({ schoolClass: student.schoolClass, isActive: true })
    .populate('teacher', 'uid')
    .sort({ name: 1 })
    .lean()) as unknown as PopulatedSubject[];

  const teacherIds = subjects.flatMap((s) => (s.teacher ? [s.teacher._id] : []));
  const names = await getNamesByUserIds(teacherIds);

  return {
    grade: schoolClass?.grade ?? null,
    subjects: subjects.map((s) => ({
      _id: String(s._id),
      name: s.name,
      code: s.code,
      teacher: s.teacher ? (names.get(String(s.teacher._id)) ?? s.teacher.uid) : null,
    })),
  };
};