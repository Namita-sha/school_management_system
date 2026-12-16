import api from './api';
import type {
  CreateSubjectPayload,
  Subject,
  SubjectOptions,
  UpdateSubjectPayload,
} from '../types/subject';

export const getSubjects = async (schoolClass?: string): Promise<Subject[]> => {
  const res = await api.get<{ subjects: Subject[] }>('/subjects', {
    params: schoolClass ? { schoolClass } : undefined,
  });
  return res.data.subjects;
};

export const getSubjectOptions = async (): Promise<SubjectOptions> => {
  const res = await api.get<SubjectOptions>('/subjects/options');
  return res.data;
};

export const createSubject = async (payload: CreateSubjectPayload): Promise<Subject> => {
  const res = await api.post<{ subject: Subject }>('/subjects', payload);
  return res.data.subject;
};

export const updateSubject = async (id: string, payload: UpdateSubjectPayload): Promise<Subject> => {
  const res = await api.put<{ subject: Subject }>(`/subjects/${id}`, payload);
  return res.data.subject;
};

export const deactivateSubject = async (id: string) => {
  const res = await api.delete<{ message: string }>(`/subjects/${id}`);
  return res.data;
};