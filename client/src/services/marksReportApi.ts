import api from './api';
import type { ClassResults, MarksFilters, ReportMark } from '../types/marksReport';

export const getAllMarks = async (filters: Partial<MarksFilters>): Promise<ReportMark[]> => {
  const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
  const res = await api.get<{ marks: ReportMark[] }>('/marks', { params });
  return res.data.marks;
};

export const getExamNames = async (): Promise<string[]> => {
  const res = await api.get<{ exams: string[] }>('/marks/exams');
  return res.data.exams;
};

export const getClassResults = async (classId: string, examName: string): Promise<ClassResults> => {
  const res = await api.get<ClassResults>(`/marks/results/${classId}`, { params: { examName } });
  return res.data;
};
export const updateMarkEntry = async (id: string, marksObtained: number) => {
  const res = await api.put(`/marks/${id}`, { marksObtained });
  return res.data;
};

export const deleteMarkEntry = async (id: string) => {
  const res = await api.delete(`/marks/${id}`);
  return res.data;
};