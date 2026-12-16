import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError';
import {
  applyLeave,
  listMyLeaves,
  cancelLeave,
  listAllLeaves,
  decideLeave,
} from '../services/leave.service';
import type { LeaveStatus } from '../models/Leave';

const isFilledText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const readId = (value: unknown): string => {
  const id = String(value);
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'id is not valid');
  return id;
};

export const createLeave = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  if (req.user.role !== 'student' && req.user.role !== 'teacher') {
    throw new ApiError(403, 'Only students and teachers can apply for leave');
  }

  const { fromDate, toDate, reason } = (req.body ?? {}) as Record<string, unknown>;
  if (!isFilledText(fromDate)) throw new ApiError(400, 'fromDate is required');
  if (!isFilledText(toDate)) throw new ApiError(400, 'toDate is required');
  if (!isFilledText(reason)) throw new ApiError(400, 'reason is required');

  const leave = await applyLeave(req.user.userId, req.user.role, {
    fromDate: fromDate.trim(),
    toDate: toDate.trim(),
    reason: reason.trim(),
  });
  res.status(201).json({ leave });
};

export const getMyLeaves = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const leaves = await listMyLeaves(req.user.userId);
  res.json({ leaves });
};

export const removeMyLeave = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  await cancelLeave(readId(req.params.id), req.user.userId);
  res.json({ message: 'Leave cancelled' });
};

export const getAllLeaves = async (req: Request, res: Response): Promise<void> => {
  const status = req.query.status as string | undefined;
  if (status !== undefined && !['pending', 'approved', 'rejected'].includes(status)) {
    throw new ApiError(400, 'status must be pending, approved or rejected');
  }
  const leaves = await listAllLeaves(status as LeaveStatus | undefined);
  res.json({ leaves });
};

export const decideOnLeave = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const { decision, note } = (req.body ?? {}) as Record<string, unknown>;
  if (decision !== 'approved' && decision !== 'rejected') {
    throw new ApiError(400, 'decision must be approved or rejected');
  }
  if (note !== undefined && typeof note !== 'string') {
    throw new ApiError(400, 'note must be text');
  }

  const leave = await decideLeave(
    readId(req.params.id),
    req.user.userId,
    decision,
    (note ?? '').trim()
  );
  res.json({ leave });
};
