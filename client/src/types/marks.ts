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