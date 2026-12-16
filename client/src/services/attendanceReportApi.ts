import api from './api';
import type { ClassReport, DaySummary, StudentAttendance } from '../types/attendanceReport';

export const getDaySummary = async (date: string): Promise<DaySummary> => {
  const res = await api.get<DaySummary>('/attendance/summary', { params: { date } });
  return res.data;
};

export const getClassReport = async (classId: string, from: string, to: string): Promise<ClassReport> => {
  const res = await api.get<ClassReport>(`/attendance/report/${classId}`, { params: { from, to } });
  return res.data;
};

export const getStudentAttendance = async (
  studentId: string,
  from?: string,
  to?: string
): Promise<StudentAttendance> => {
  const res = await api.get<StudentAttendance>(`/attendance/student/${studentId}`, { params: { from, to } });
  return res.data;
};