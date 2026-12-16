import { Types } from 'mongoose';
import { Leave, LeaveStatus } from '../models/Leave';
import { ApiError } from '../utils/ApiError';

export interface LeaveInput {
  fromDate: string; // YYYY-MM-DD
  toDate: string;
  reason: string;
}

const toDate = (value: string): Date => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(400, 'dates must be in YYYY-MM-DD format');
  }
  const d = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new ApiError(400, 'date is not valid');
  return d;
};

const todayUtc = (): Date => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
};

export const applyLeave = async (
  applicantId: string,
  role: 'student' | 'teacher',
  input: LeaveInput
) => {
  const fromDate = toDate(input.fromDate);
  const toDateValue = toDate(input.toDate);

  if (toDateValue < fromDate) throw new ApiError(400, 'toDate cannot be before fromDate');
  if (fromDate < todayUtc()) throw new ApiError(400, 'fromDate cannot be in the past');

  const applicant = new Types.ObjectId(applicantId);

  const overlap = await Leave.findOne({
    applicant,
    status: { $in: ['pending', 'approved'] },
    fromDate: { $lte: toDateValue },
    toDate: { $gte: fromDate },
  });
  if (overlap) {
    throw new ApiError(409, 'You already have a pending or approved leave on these dates');
  }

  return Leave.create({
    applicant,
    applicantRole: role,
    fromDate,
    toDate: toDateValue,
    reason: input.reason,
  });
};

export const listMyLeaves = async (applicantId: string) => {
  return Leave.find({ applicant: new Types.ObjectId(applicantId) }).sort({ fromDate: -1 });
};

export const cancelLeave = async (id: string, applicantId: string) => {
  const leave = await Leave.findById(id);
  if (!leave || leave.applicant.toString() !== applicantId) {
    throw new ApiError(404, 'Leave not found');
  }
  if (leave.status !== 'pending') {
    throw new ApiError(409, 'Only a pending leave can be cancelled');
  }
  await leave.deleteOne();
};

export const listAllLeaves = async (status?: LeaveStatus) => {
  const filter = status ? { status } : {};
  return Leave.find(filter)
    .sort({ createdAt: -1 })
    .populate('applicant', 'name uid');
};

export const decideLeave = async (
  id: string,
  reviewerId: string,
  decision: 'approved' | 'rejected',
  note: string
) => {
  if (decision === 'rejected' && !note) {
    throw new ApiError(400, 'A note is required when rejecting a leave');
  }

  const leave = await Leave.findById(id);
  if (!leave) throw new ApiError(404, 'Leave not found');
  if (leave.status !== 'pending') {
    throw new ApiError(409, 'This leave has already been decided');
  }

  leave.status = decision;
  leave.reviewedBy = new Types.ObjectId(reviewerId);
  leave.reviewNote = note;
  leave.reviewedAt = new Date();
  await leave.save();
  return leave;
};
