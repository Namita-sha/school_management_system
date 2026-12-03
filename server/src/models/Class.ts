import { Schema, model, Types } from 'mongoose';

export interface ISchoolClass {
  grade: number;
  classTeacher: Types.ObjectId | null;
}

const schoolClassSchema = new Schema<ISchoolClass>(
  {
    grade: { type: Number, required: true, unique: true, min: 1, max: 12 },
    classTeacher: { type: Schema.Types.ObjectId, ref: 'Teacher', default: null },
  },
  { timestamps: true }
);

export const SchoolClass = model<ISchoolClass>('SchoolClass', schoolClassSchema);