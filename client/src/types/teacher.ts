export interface TeacherUser {
  _id: string;
  uid: string;
  isActive: boolean;
}

export interface Teacher {
  _id: string;
  employeeId: string;
  name: string;
  department: string;
  phone: string;
  joiningDate: string;
  isDeleted: boolean;
  user: TeacherUser;
}

export interface PageResult<T> { //T is list of any kind of things, in this case it is list of teachers
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}