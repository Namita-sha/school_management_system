export interface StudentUser {
  _id: string;
  uid: string;
  isActive: boolean;
}

export interface StudentClass {
  _id: string;
  grade: number;
}

export interface Student {
  _id: string;
  admissionNumber: string;
  name: string;
  dateOfBirth: string;
  guardianName: string;
  phone: string;
  address: string;
  isDeleted: boolean;
  user: StudentUser;
  schoolClass: StudentClass;
}