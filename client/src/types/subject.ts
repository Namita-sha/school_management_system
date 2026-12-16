export interface SubjectClass {
  _id: string;
  grade: string | number;
}

export interface SubjectTeacher {
  _id: string;
  uid: string;
  role: string;
  name?: string; 
}

export interface Subject {
  _id: string;
  name: string;
  code: string;
  schoolClass: SubjectClass | null;
  teacher: SubjectTeacher | null;
  isActive: boolean;
}

export interface SubjectForm {
  name: string;
  code: string;
  schoolClass: string;
  teacher: string;
}

export interface CreateSubjectPayload {
  name: string;
  code: string;
  schoolClass: string;
  teacher: string | null;
}

export interface UpdateSubjectPayload {
  name?: string;
  code?: string;
  teacher?: string | null;
}
export interface ClassOption {
  _id: string;
  grade: string | number;
}

export interface TeacherOption {
  userId: string; 
  name: string;
  employeeId: string;
}

export interface SubjectOptions {
  classes: ClassOption[];
  teachers: TeacherOption[];
}