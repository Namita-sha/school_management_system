import api from './api';
import type { MyClassesResponse, MyStudent, MySubject } from '../types/teacherPortal';

export const getMyClasses = async (): Promise<MyClassesResponse> => {
  const res = await api.get<MyClassesResponse>('/teacher-portal/classes');
  return res.data;
};

export const getMyStudents = async (): Promise<MyStudent[]> => {
  const res = await api.get<{ students: MyStudent[] }>('/teacher-portal/students');
  return res.data.students;
};

export const getMySubjects = async (): Promise<MySubject[]> => {
  const res = await api.get<{ subjects: MySubject[] }>('/teacher-portal/subjects');
  return res.data.subjects;
};