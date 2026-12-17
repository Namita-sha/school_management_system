import type { DayStatus } from './attendanceReport';

export interface TeacherOption {
  _id: string;
  name: string;
  employeeId: string;
  department: string;
}

export interface TeacherDayRow extends TeacherOption {
  status: DayStatus | null;
}

export interface TeacherDaySheet {
  date: string;
  marked: boolean;
  teachers: TeacherDayRow[];
  totals: {
    teachers: number;
    present: number;
    absent: number;
    late: number;
    notMarked: number;
    percentage: number;
  };
}

export interface TeacherAttendanceData {
  teacher: TeacherOption;
    summary: { total: number; present: number; absent: number; late: number; percentage: number };
  days: { date: string; status: DayStatus }[];
}

export interface SaveTeacherAttendancePayload {
  date: string;
  records: { teacher: string; status: DayStatus }[];
}