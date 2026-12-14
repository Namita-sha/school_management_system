import api from './api';
import type { MyMarks } from '../types/marks';

export const getMyMarks = async (): Promise<MyMarks> => {
  const res = await api.get<MyMarks>('/marks/me');
  return res.data;
};