import { Schema, model, Types } from 'mongoose';

export interface IMark {
  student: Types.ObjectId;
  schoolClass: Types.ObjectId;
  subject: Types.ObjectId;
  examName: string;
  maxMarks: number;
  marksObtained: number;
  markedBy: Types.ObjectId;
}

const markSchema = new Schema<IMark>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    schoolClass: { type: Schema.Types.ObjectId, ref: 'SchoolClass', required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    examName: { type: String, required: true, trim: true },
    maxMarks: { type: Number, required: true, min: 1 },
    marksObtained: { type: Number, required: true, min: 0 },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

markSchema.index({ student: 1, subject: 1, examName: 1 }, { unique: true });
markSchema.index({ subject: 1, examName: 1 });

export const Mark = model<IMark>('Mark', markSchema);