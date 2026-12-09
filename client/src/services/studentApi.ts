import api from './api';
import type { PageResult } from '../types/teacher';
import type { Student } from '../types/student';
import type { SchoolClass } from '../types/schoolClass';

export interface StudentListParams {
  page?: number;
  limit?: number;
  search?: string;
  schoolClass?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  removed?: boolean;
}

export interface StudentChanges {
  name?: string;
  guardianName?: string;
  phone?: string;
  address?: string;
}

export const getStudents = async (params: StudentListParams): Promise<PageResult<Student>> => {
  const res = await api.get<PageResult<Student>>('/students', { params });
  return res.data;
};

export const editStudent = async (id: string, changes: StudentChanges) => {
  const res = await api.patch(`/students/${id}`, changes);
  return res.data;
};

export const setStudentActive = async (id: string, isActive: boolean) => {
  const res = await api.patch(`/students/${id}/active`, { isActive });
  return res.data;
};

export const removeStudent = async (id: string) => {
  const res = await api.delete(`/students/${id}`);
  return res.data;
};

export const restoreStudent = async (id: string) => {
  const res = await api.patch(`/students/${id}/restore`);
  return res.data;
};

export const getClasses = async (): Promise<SchoolClass[]> => {
  const res = await api.get<{ classes: SchoolClass[] }>('/classes');
  return res.data.classes;
};

export const permanentDeleteStudent = async (id: string) => {
  const res = await api.delete(`/students/${id}/permanent`);
  return res.data;
};