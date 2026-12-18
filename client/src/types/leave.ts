export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveApplicant {
  _id: string;
  name?: string;
  uid?: string;
}

export interface Leave {
  _id: string;
  applicant: string | LeaveApplicant;
  applicantRole: 'student' | 'teacher';
  fromDate: string;
  toDate: string;
  reason: string;
  status: LeaveStatus;
  reviewNote?: string;
  createdAt: string;
  classGrade?: number | null;
}

export interface LeaveForm {
  fromDate: string;
  toDate: string;
  reason: string;
}
