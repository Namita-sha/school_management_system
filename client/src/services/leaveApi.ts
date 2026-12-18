import api from './api';
import type { Leave, LeaveForm, LeaveStatus } from '../types/leave';

export const applyLeave = async (form: LeaveForm) => {
  const res = await api.post('/leaves', form);
  return res.data;
};

export const getMyLeaves = async (): Promise<Leave[]> => {
  const res = await api.get<{ leaves: Leave[] }>('/leaves/me');
  return res.data.leaves;
};

export const cancelLeave = async (id: string) => {
  const res = await api.delete(`/leaves/${id}`);
  return res.data;
};

export const getAllLeaves = async (status?: LeaveStatus, classId?: string): Promise<Leave[]> => {
  const params: Record<string, string> = {};
  if (status) params.status = status;
  if (classId) params.classId = classId;
  const res = await api.get<{ leaves: Leave[] }>('/leaves', { params });
  return res.data.leaves;
};

export const decideLeave = async (id: string, decision: 'approved' | 'rejected', note: string) => {
  const res = await api.patch(`/leaves/${id}/decision`, { decision, note });
  return res.data;
};
