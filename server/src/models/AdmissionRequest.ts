import { Schema, model } from 'mongoose';

export type AdmissionStatus = 'pending' | 'approved' | 'rejected';

export interface IAdmissionRequest {
  studentName: string;
  dateOfBirth: Date;
  classApplied: number;
  guardianName: string;
  phone: string;
  address: string;
  status: AdmissionStatus;
  reviewedAt: Date | null;
}

const admissionRequestSchema = new Schema<IAdmissionRequest>(
  {
    studentName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    classApplied: { type: Number, required: true, min: 1, max: 12 },
    guardianName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const AdmissionRequest = model<IAdmissionRequest>(
  'AdmissionRequest',
  admissionRequestSchema
);