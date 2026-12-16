export interface ReportMark {
  _id: string;
  student: { _id: string; name: string; admissionNumber: string } | null;
  schoolClass: { _id: string; grade: number } | null;
  subject: { _id: string; name: string; code: string } | null;
  examName: string;
  maxMarks: number;
  marksObtained: number;
  percentage: number;
  markedBy: { _id: string; uid: string; name?: string } | null;
}

export interface MarksFilters {
  schoolClass: string;
  subject: string;
  examName: string;
  teacher: string;
}

export interface ResultSubject {
  _id: string;
  name: string;
  code: string;
  average: number;
}

export interface ResultStudent {
  _id: string;
  name: string;
  admissionNumber: string;
  scores: Record<string, { obtained: number; max: number }>;
  totalObtained: number;
  totalMax: number;
  percentage: number;
  rank: number;
  result: 'pass' | 'fail';
}

export interface ClassResults {
  grade: number;
  examName: string;
  passPercent: number;
  subjects: ResultSubject[];
  students: ResultStudent[];
  summary: {
    students: number;
    classAverage: number;
    highest: number;
    lowest: number;
    passed: number;
  };
}