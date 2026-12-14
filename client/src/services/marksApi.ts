import api from './api';
import type { MyMarks, SaveMarksPayload, SavedMark } from '../types/marks';

export const getMyMarks = async (): Promise<MyMarks> => {
  const res = await api.get<MyMarks>('/marks/me');
  return res.data;
};

export const getSubjectMarks = async (subjectId: string, examName: string): Promise<SavedMark[]> => {
  const res = await api.get<{ marks: SavedMark[] }>(`/marks/subject/${subjectId}`, {
    params: { examName },
  });
  return res.data.marks;
};

export const saveMarks = async (payload: SaveMarksPayload) => {
  const res = await api.post('/marks', payload);
  return res.data;
};