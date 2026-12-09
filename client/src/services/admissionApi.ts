import api from './api';
import type { PageResult } from '../types/teacher';
import type {
  AdmissionRequest,
  AdmissionStatus,
  ApprovedStudent,
  NewAdmission,
} from '../types/admission';

export interface AdmissionListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: AdmissionStatus;
  classApplied?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export const submitAdmission = async (form: NewAdmission) => {
  const res = await api.post<{ message: string; id: string }>('/admissions', form);
  return res.data;
};

export const getAdmissions = async (
  params: AdmissionListParams
): Promise<PageResult<AdmissionRequest>> => {
  const res = await api.get<PageResult<AdmissionRequest>>('/admissions', { params });
  return res.data;
};

export const approveAdmission = async (id: string): Promise<ApprovedStudent> => {
  const res = await api.patch<{ student: ApprovedStudent }>(`/admissions/${id}/approve`);
  return res.data.student;
};

export const rejectAdmission = async (id: string): Promise<AdmissionRequest> => {
  const res = await api.patch<{ request: AdmissionRequest }>(`/admissions/${id}/reject`);
  return res.data.request;
};