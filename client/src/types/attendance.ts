export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface RosterStudent {
  _id: string;
  name: string;
  admissionNumber: string;
}

export interface SubjectOption {
  _id: string;
  name: string;
  code: string;
}

export interface AttendanceRecordInput {
  student: string;
  status: AttendanceStatus;
}

export interface SaveAttendancePayload {
  schoolClass: string;
  subject?: string;
  date: string;
  records: AttendanceRecordInput[];
}

export interface SavedAttendance {
  records: {
    student: { _id: string; name: string; admissionNumber: string };
    status: AttendanceStatus;
  }[];
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
}

export interface AttendanceDay {
  date: string;
  subject: { name: string; code: string } | null;
  status: AttendanceStatus;
}

export interface MyAttendance {
  summary: AttendanceSummary;
  days: AttendanceDay[];
}