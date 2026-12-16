import api from './api';
import type { ClassDetail, ClassOverview } from '../types/classOverview';

export const getClassOverview = async (): Promise<ClassOverview> => {
  const res = await api.get<ClassOverview>('/class-overview');
  return res.data;
};

export const getClassDetail = async (classId: string): Promise<ClassDetail> => {
  const res = await api.get<ClassDetail>(`/class-overview/${classId}`);
  return res.data;
};

export const setClassTeacher = async (classId: string, teacher: string | null) => {
  const res = await api.put(`/class-overview/${classId}/teacher`, { teacher });
  return res.data;
};