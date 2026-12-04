import mongoose from 'mongoose';
import { Student } from '../models/Student';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { parsePageQuery, buildPageResult, escapeRegex } from '../utils/pagination';

const STUDENT_SORT_FIELDS = ['name', 'admissionNumber', 'createdAt'];

export const listStudents = async (query: Record<string, unknown>) => {
  const options = parsePageQuery(query, STUDENT_SORT_FIELDS);

  const showRemoved = query.removed === 'true';
  const filter: Record<string, unknown> = { isDeleted: showRemoved };

  if (options.search) {
    const regex = new RegExp(escapeRegex(options.search), 'i');
    filter.$or = [{ name: regex }, { admissionNumber: regex }];
  }

  if (typeof query.schoolClass === 'string' && query.schoolClass.trim()) {
    if (!mongoose.isValidObjectId(query.schoolClass)) {
      throw new ApiError(400, 'Invalid class id');
    }
    filter.schoolClass = query.schoolClass;
  }

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate('user', 'uid isActive')
      .populate('schoolClass')
      .sort({ [options.sort]: options.order })
      .skip(options.skip)
      .limit(options.limit),
    Student.countDocuments(filter),
  ]);

  return buildPageResult(students, total, options);
};

export interface UpdateStudentInput {
  name?: string;
  guardianName?: string;
  phone?: string;
  address?: string;
}

const findStudentOrFail = async (id: string, includeDeleted = false) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(404, 'Student not found');
  }
  const student = await Student.findById(id);
  if (!student || (student.isDeleted && !includeDeleted)) {
    throw new ApiError(404, 'Student not found');
  }
  return student;
};

export const updateStudent = async (id: string, input: UpdateStudentInput) => {
  const student = await findStudentOrFail(id);

  if (input.name !== undefined) student.name = input.name;
  if (input.guardianName !== undefined) student.guardianName = input.guardianName;
  if (input.phone !== undefined) student.phone = input.phone;
  if (input.address !== undefined) student.address = input.address;

  await student.save();
  return student;
};

export const setStudentActive = async (id: string, isActive: boolean) => {
  const student = await findStudentOrFail(id);
  await User.findByIdAndUpdate(student.user, { isActive });
  return { id: student.id, isActive };
};

export const softDeleteStudent = async (id: string) => {
  const student = await findStudentOrFail(id);
  student.isDeleted = true;
  student.deletedAt = new Date();
  await student.save();
  await User.findByIdAndUpdate(student.user, { isActive: false });
};

export const restoreStudent = async (id: string) => {
  const student = await findStudentOrFail(id, true);
  student.isDeleted = false;
  student.deletedAt = null;
  await student.save();
  await User.findByIdAndUpdate(student.user, { isActive: true });
  return { id: student.id };
};

export const permanentDeleteStudent = async (id: string) => {
  const student = await findStudentOrFail(id, true);

  if (!student.isDeleted) {
    throw new ApiError(409, 'Remove the student first, then delete permanently');
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Student.deleteOne({ _id: student._id }, { session });
      await User.deleteOne({ _id: student.user }, { session });
    });
  } finally {
    await session.endSession();
  }
};