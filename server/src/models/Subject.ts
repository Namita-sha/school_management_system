import { Schema, model, Types } from 'mongoose';

export interface ISubject {
  name: string;
  code: string;
  schoolClass: Types.ObjectId;
  teacher: Types.ObjectId | null;
  isActive: boolean;
}

const subjectSchema = new Schema<ISubject>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    schoolClass: { type: Schema.Types.ObjectId, ref: 'SchoolClass', required: true },
    teacher: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Subject = model<ISubject>('Subject', subjectSchema);