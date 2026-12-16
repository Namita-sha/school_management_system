import api from './api';

export interface MyClassSubjects {
  grade: number | null;
  subjects: { _id: string; name: string; code: string; teacher: string | null }[];
}

export const getMyClassSubjects = async (): Promise<MyClassSubjects> => {
  const res = await api.get<MyClassSubjects>('/student-portal/subjects');
  return res.data;
};