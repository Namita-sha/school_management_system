import { parsePageQuery, buildPageResult, escapeRegex } from '../utils/pagination';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { Teacher } from '../models/Teacher';
import { ApiError } from '../utils/ApiError';

export interface CreateTeacherInput {
  employeeId: string;
  name: string;
  department: string;
  phone: string;
  password: string;
}

export const createTeacher = async (input: CreateTeacherInput) => {
  if (input.password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  const uid = input.employeeId.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, 10);
  const session = await mongoose.startSession();

  try {
    let created: { id: string; uid: string; employeeId: string; name: string } | null = null;

    await session.withTransaction(async () => {
      const [user] = await User.create(
        [{ uid, passwordHash, role: 'teacher', mustChangePassword: true }],
        { session }
      );
      const [teacher] = await Teacher.create(
        [
          {
            user: user._id,
            employeeId: input.employeeId,
            name: input.name,
            department: input.department,
            phone: input.phone,
          },
        ],
        { session }
      );
      created = { id: teacher.id, uid: user.uid, employeeId: teacher.employeeId, name: teacher.name };
    });

    return created;
  } catch (err: any) {
    if (err?.code === 11000) {
      throw new ApiError(409, 'A teacher with this employee ID already exists');
    }
    throw err;
  } finally {
    await session.endSession();
  }
};

const TEACHER_SORT_FIELDS = ['name', 'employeeId', 'department', 'createdAt'];

export const listTeachers = async (query: Record<string, unknown>) => {
  const options = parsePageQuery(query, TEACHER_SORT_FIELDS);

  const showRemoved = query.removed === 'true';
const filter: Record<string, unknown> = { isDeleted: showRemoved };

  if (options.search) {
    const regex = new RegExp(escapeRegex(options.search), 'i');
    filter.$or = [{ name: regex }, { employeeId: regex }, { department: regex }];
  }

  if (typeof query.department === 'string' && query.department.trim()) {
    filter.department = query.department.trim();
  }

  const [teachers, total] = await Promise.all([
    Teacher.find(filter)
      .populate('user', 'uid isActive')
      .sort({ [options.sort]: options.order })
      .skip(options.skip)
      .limit(options.limit),
    Teacher.countDocuments(filter),
  ]);

  return buildPageResult(teachers, total, options);
};
export interface UpdateTeacherInput {
  name?: string;
  department?: string;
  phone?: string;
}

const findTeacherOrFail = async (id: string, includeDeleted = false) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(404, 'Teacher not found');
  }
  const teacher = await Teacher.findById(id);
  if (!teacher || (teacher.isDeleted && !includeDeleted)) {
    throw new ApiError(404, 'Teacher not found');
  }
  return teacher;
};

export const updateTeacher = async (id: string, input: UpdateTeacherInput) => {
  const teacher = await findTeacherOrFail(id);

  if (input.name !== undefined) teacher.name = input.name;
  if (input.department !== undefined) teacher.department = input.department;
  if (input.phone !== undefined) teacher.phone = input.phone;

  await teacher.save();
  return teacher;
};

export const setTeacherActive = async (id: string, isActive: boolean) => {
  const teacher = await findTeacherOrFail(id);
  await User.findByIdAndUpdate(teacher.user, { isActive });
  return { id: teacher.id, isActive };
};

export const softDeleteTeacher = async (id: string) => {
  const teacher = await findTeacherOrFail(id);
  teacher.isDeleted = true;
  teacher.deletedAt = new Date();
  await teacher.save();
  await User.findByIdAndUpdate(teacher.user, { isActive: false });
};

export const restoreTeacher = async (id: string) => {
  const teacher = await findTeacherOrFail(id, true);
  teacher.isDeleted = false;
  teacher.deletedAt = null;
  await teacher.save();
  await User.findByIdAndUpdate(teacher.user, { isActive: true });
  return { id: teacher.id };
};

export const permanentDeleteTeacher = async (id: string) => {
  const teacher = await findTeacherOrFail(id, true);

  if (!teacher.isDeleted) {
    throw new ApiError(409, 'Remove the teacher first, then delete permanently');
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Teacher.deleteOne({ _id: teacher._id }, { session });
      await User.deleteOne({ _id: teacher.user }, { session });
    });
  } finally {
    await session.endSession();
  }
};