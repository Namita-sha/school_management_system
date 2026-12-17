import api from './api';
import type {
  SaveTeacherAttendancePayload,
  TeacherAttendanceData,
  TeacherDaySheet,
  TeacherOption,
} from '../types/teacherAttendance';

export const getTeacherRoster = async (): Promise<TeacherOption[]> => {
  const res = await api.get<{ teachers: TeacherOption[] }>('/teacher-attendance/roster');
  return res.data.teachers;
};

export const getTeacherDay = async (date: string): Promise<TeacherDaySheet> => {
  const res = await api.get<TeacherDaySheet>('/teacher-attendance/day', { params: { date } });
  return res.data;
};

export const saveTeacherAttendance = async (payload: SaveTeacherAttendancePayload) => {
  const res = await api.post('/teacher-attendance', payload);
  return res.data;
};

export const getTeacherAttendance = async (
  teacherId: string,
  from?: string,
  to?: string
): Promise<TeacherAttendanceData> => {
  const res = await api.get<TeacherAttendanceData>(`/teacher-attendance/teacher/${teacherId}`, {
    params: { from, to },
  });
  return res.data;
};

export const getMyTeacherAttendance = async (
  from?: string,
  to?: string
): Promise<TeacherAttendanceData> => {
  const res = await api.get<TeacherAttendanceData>('/teacher-attendance/me', { params: { from, to } });
  return res.data;
};