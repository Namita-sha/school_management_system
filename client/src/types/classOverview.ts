export interface OverviewClass {
  _id: string;
  grade: number;
  classTeacher: { _id: string; name: string } | null;
  students: number;
  subjects: number;
}

export interface TeacherChoice {
  _id: string;
  name: string;
  employeeId: string;
}

export interface ClassOverview {
  classes: OverviewClass[];
  teachers: TeacherChoice[];
}

export interface ClassDetail {
  _id: string;
  grade: number;
  classTeacher: { _id: string; name: string; employeeId: string } | null;
  students: { _id: string; name: string; admissionNumber: string; guardianName: string; phone: string }[];
  subjects: { _id: string; name: string; code: string; teacher: string | null }[];
}