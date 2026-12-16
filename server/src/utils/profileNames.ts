import { Types } from 'mongoose';
import { Teacher } from '../models/Teacher';
import { Student } from '../models/Student';

export const getNamesByUserIds = async (ids: Types.ObjectId[]): Promise<Map<string, string>> => {
  const names = new Map<string, string>();
  if (ids.length === 0) return names;

  const [teachers, students] = await Promise.all([
    Teacher.find({ user: { $in: ids } }).select('user name').lean(),
    Student.find({ user: { $in: ids } }).select('user name').lean(),
  ]);

  teachers.forEach((t) => names.set(String(t.user), t.name));
  students.forEach((s) => names.set(String(s.user), s.name));
  return names;
};