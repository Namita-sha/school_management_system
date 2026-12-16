export interface MyClass {
  _id: string;
  grade: number;
  students: number;
}

export interface MyClassesResponse {
  teacher: { name: string; employeeId: string; department: string };
  classes: MyClass[];
}

export interface MyStudent {
  _id: string;
  name: string;
  admissionNumber: string;
  guardianName: string;
  phone: string;
  schoolClass: { _id: string; grade: number } | null;
}

export interface MySubject {
  _id: string;
  name: string;
  code: string;
  schoolClass: { _id: string; grade: number } | null;
  students: number;
}