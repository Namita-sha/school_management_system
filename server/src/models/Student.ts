import { Schema, model, Types } from 'mongoose';

export interface IStudent {
  user: Types.ObjectId;
  admissionNumber: string;
  name: string;
  dateOfBirth: Date;
  schoolClass: Types.ObjectId;
  guardianName: string;
  phone: string;
  address: string;
  isDeleted: boolean;
  deletedAt: Date | null;
}

const studentSchema = new Schema<IStudent>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    admissionNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    schoolClass: { type: Schema.Types.ObjectId, ref: 'SchoolClass', required: true },
    guardianName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Student = model<IStudent>('Student', studentSchema);