export type AdmissionStatus = 'pending' | 'approved' | 'rejected';

export interface NewAdmission {
  studentName: string;
  dateOfBirth: string;
  classApplied: number;
  guardianName: string;
  phone: string;
  address: string;
}

export interface AdmissionRequest {
  _id: string;
  studentName: string;
  dateOfBirth: string;
  classApplied: number;
  guardianName: string;
  phone: string;
  address: string;
  status: AdmissionStatus;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovedStudent {
  id: string;
  uid: string;
  admissionNumber: string;
  name: string;
}