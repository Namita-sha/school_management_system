export type MyMark = {
  subject: { _id: string; name: string; code: string };
  examName: string;
  maxMarks: number;
  marksObtained: number;
  percentage: number;
};

export type MyMarks = {
  summary: {
    exams: number;
    totalObtained: number;
    totalMax: number;
    percentage: number;
  };
  marks: MyMark[];
};
export type MarkRecordInput = { student: string; marksObtained: number };

export type SaveMarksPayload = {
  subject: string;
  examName: string;
  maxMarks: number;
  records: MarkRecordInput[];
};

export type SavedMark = {
  student: { _id: string; name: string; admissionNumber: string };
  maxMarks: number;
  marksObtained: number;
};