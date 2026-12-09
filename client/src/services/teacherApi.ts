import api from './api';
import type { PageResult, Teacher } from '../types/teacher';

export interface TeacherListParams {
  page?: number;
  limit?: number;
  search?: string;
  department?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  removed?: boolean;
}

export interface NewTeacher {
  employeeId: string;
  name: string;
  department: string;
  phone: string;
  password: string;
}

export interface TeacherChanges {
  name?: string;
  department?: string;
  phone?: string;
}

export const getTeachers = async (params: TeacherListParams): Promise<PageResult<Teacher>> => {
  const res = await api.get<PageResult<Teacher>>('/teachers', { params });
  return res.data;
};

export const addTeacher = async (teacher: NewTeacher) => {
  const res = await api.post('/teachers', teacher);
  return res.data;
};

export const editTeacher = async (id: string, changes: TeacherChanges) => {
  const res = await api.patch(`/teachers/${id}`, changes);
  return res.data;
};

export const setTeacherActive = async (id: string, isActive: boolean) => {
  const res = await api.patch(`/teachers/${id}/active`, { isActive });
  return res.data;
};

export const removeTeacher = async (id: string) => {
  const res = await api.delete(`/teachers/${id}`);
  return res.data;
};

export const restoreTeacher = async (id: string) => {
  const res = await api.patch(`/teachers/${id}/restore`);
  return res.data;
};

export const permanentDeleteTeacher = async (id: string) => {
  const res = await api.delete(`/teachers/${id}/permanent`);
  return res.data;
};