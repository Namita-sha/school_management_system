import bcrypt from 'bcrypt';
import mongoose, { isValidObjectId } from 'mongoose';
import { AdmissionRequest } from '../models/AdmissionRequest';
import { Counter } from '../models/Counter';
import { SchoolClass } from '../models/Class';
import { Student } from '../models/Student';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { buildPageResult, escapeRegex, parsePageQuery } from '../utils/pagination';

export interface AdmissionInput {
  studentName: string;
  dateOfBirth: Date;
  classApplied: number;
  guardianName: string;
  phone: string;
  address: string;
}

export const createAdmissionRequest = async (input: AdmissionInput) => {
  const request = await AdmissionRequest.create({
    studentName: input.studentName,
    dateOfBirth: input.dateOfBirth,
    classApplied: input.classApplied,
    guardianName: input.guardianName,
    phone: input.phone,
    address: input.address,
  });
  return request;
};

const ADMISSION_SORT_FIELDS = ['createdAt', 'studentName', 'classApplied', 'status'];
const STATUSES = ['pending', 'approved', 'rejected'];

export const listAdmissionRequests = async (query: Record<string, unknown>) => {
  const options = parsePageQuery(query, ADMISSION_SORT_FIELDS, 'createdAt');
  const filter: Record<string, unknown> = {};

  if (typeof query.status === 'string' && STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  const grade = Number(query.classApplied);
  if (Number.isInteger(grade) && grade >= 1 && grade <= 12) {
    filter.classApplied = grade;
  }

  if (options.search) {
    filter.studentName = { $regex: escapeRegex(options.search), $options: 'i' };
  }

  const [data, total] = await Promise.all([
    AdmissionRequest.find(filter)
      .sort({ [options.sort]: options.order })
      .skip(options.skip)
      .limit(options.limit),
    AdmissionRequest.countDocuments(filter),
  ]);

  return buildPageResult(data, total, options);
};

export const rejectAdmissionRequest = async (id: string) => {
  if (!isValidObjectId(id)) {
    throw new ApiError(404, 'Admission request not found');
  }

  const rejected = await AdmissionRequest.findOneAndUpdate(
    { _id: id, status: 'pending' },
    { status: 'rejected', reviewedAt: new Date() },
    { returnDocument: 'after' }
  );

  if (!rejected) {
    const exists = await AdmissionRequest.exists({ _id: id });
    if (!exists) throw new ApiError(404, 'Admission request not found');
    throw new ApiError(409, 'This request has already been decided');
  }

  return rejected;
};

const pad = (n: number, size: number): string => String(n).padStart(size, '0');

export const approveAdmissionRequest = async (id: string) => {
  if (!isValidObjectId(id)) {
    throw new ApiError(404, 'Admission request not found');
  }

  const request = await AdmissionRequest.findById(id);
  if (!request) throw new ApiError(404, 'Admission request not found');
  if (request.status !== 'pending') {
    throw new ApiError(409, 'This request has already been decided');
  }

  const dob = request.dateOfBirth;
  const password = `${pad(dob.getUTCDate(), 2)}${pad(dob.getUTCMonth() + 1, 2)}${dob.getUTCFullYear()}`;
  const passwordHash = await bcrypt.hash(password, 10);

  const year = new Date().getFullYear();
  const session = await mongoose.startSession();

  try {
    let created: { id: string; uid: string; admissionNumber: string; name: string } | null = null;

    await session.withTransaction(async () => {
      const claimed = await AdmissionRequest.findOneAndUpdate(
        { _id: id, status: 'pending' },
        { status: 'approved', reviewedAt: new Date() },
        { returnDocument: 'after', session }
      );
      if (!claimed) throw new ApiError(409, 'This request has already been decided');

      const counter = await Counter.findOneAndUpdate(
        { key: `admission-${year}` },
        { $inc: { seq: 1 } },
        { returnDocument: 'after', upsert: true, session }
      );
      if (!counter) throw new ApiError(500, 'Could not create an admission number');
      const admissionNumber = `ADM${year}-${pad(counter.seq, 4)}`;

      const schoolClass = await SchoolClass.findOne({ grade: claimed.classApplied }).session(session);
      if (!schoolClass) {
        throw new ApiError(409, `Class ${claimed.classApplied} does not exist`);
      }

      const [user] = await User.create(
        [
          {
            uid: admissionNumber.toLowerCase(),
            passwordHash,
            role: 'student',
            mustChangePassword: true,
          },
        ],
        { session }
      );

      const [student] = await Student.create(
        [
          {
            user: user._id,
            admissionNumber,
            name: claimed.studentName,
            dateOfBirth: claimed.dateOfBirth,
            schoolClass: schoolClass._id,
            guardianName: claimed.guardianName,
            phone: claimed.phone,
            address: claimed.address,
          },
        ],
        { session }
      );

      created = {
        id: student.id,
        uid: user.uid,
        admissionNumber: student.admissionNumber,
        name: student.name,
      };
    });

    return created;
  } catch (err: any) {
    if (err?.code === 11000) {
      throw new ApiError(409, 'A student with this admission number already exists');
    }
    throw err;
  } finally {
    await session.endSession();
  }
};