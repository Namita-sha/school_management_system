import { Schema, model, Types } from 'mongoose';

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface ILeave {
  applicant: Types.ObjectId;
  applicantRole: 'student' | 'teacher';
  fromDate: Date;
  toDate: Date;
  reason: string;
  status: LeaveStatus;
  reviewedBy?: Types.ObjectId;
  reviewNote?: string;
  reviewedAt?: Date;
}

const leaveSchema = new Schema<ILeave>(
  {
    applicant: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    applicantRole: { type: String, enum: ['student', 'teacher'], required: true },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewNote: { type: String, trim: true, default: '' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

leaveSchema.index({ applicant: 1, fromDate: -1 });
leaveSchema.index({ status: 1, createdAt: -1 });

export const Leave = model<ILeave>('Leave', leaveSchema);
