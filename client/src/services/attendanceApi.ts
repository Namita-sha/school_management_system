import { isAxiosError } from 'axios';
import api from './api';
import type {
  MyAttendance,
  RosterStudent,
  SaveAttendancePayload,
  SavedAttendance,
  SubjectOption,
} from '../types/attendance';

export const getRoster = async (classId: string): Promise<RosterStudent[]> => {
  const res = await api.get<{ students: RosterStudent[] }>(`/attendance/roster/${classId}`);
  return res.data.students;
};

export const getSubjectsForClass = async (classId: string): Promise<SubjectOption[]> => {
  const res = await api.get<{ subjects: SubjectOption[] }>('/subjects', {
    params: { schoolClass: classId },
  });
  return res.data.subjects;
};

export const getSavedAttendance = async (
  classId: string,
  date: string,
  subjectId?: string,
): Promise<SavedAttendance | null> => {
  try {
    const res = await api.get<{ attendance: SavedAttendance }>(`/attendance/class/${classId}`, {
      params: { date, subject: subjectId },
    });
    return res.data.attendance;
  } catch (err) {
    if (isAxiosError(err) && err.response?.status === 404) return null;
    throw err;
  }
};

export const saveAttendance = async (payload: SaveAttendancePayload) => {
  const res = await api.post('/attendance', payload);
  return res.data;
};

export const getMyAttendance = async (from?: string, to?: string): Promise<MyAttendance> => {
  const res = await api.get<MyAttendance>('/attendance/me', { params: { from, to } });
  return res.data;
};