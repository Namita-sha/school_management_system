export type DayStatus = 'present' | 'absent' | 'late';

export interface DayClassRow {
  _id: string;
  grade: number;
  students: number;
  marked: boolean;
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

export interface DaySummary {
  date: string;
  classes: DayClassRow[];
  totals: {
    present: number;
    absent: number;
    late: number;
    classesMarked: number;
    classesTotal: number;
    percentage: number;
  };
}

export interface ClassReportStudent {
  _id: string;
  name: string;
  admissionNumber: string;
  present: number;
  absent: number;
  late: number;
  total: number;
  percentage: number;
}

export interface ClassReport {
  grade: number;
  from: string;
  to: string;
  days: { date: string; present: number; absent: number; late: number }[];
  students: ClassReportStudent[];
  summary: { daysMarked: number; averagePercentage: number };
}

export interface StudentAttendance {
  summary: { total: number; present: number; absent: number; late: number };
  days: { date: string; status: DayStatus; subject: { name: string; code: string } | null }[];
}