import {Schema, model, Types} from 'mongoose';

export interface ITeacher {
    user: Types.ObjectId;
    employeeId: string;
    name: string;
    department: string;
    phone: string;
    joiningDate: Date;
    isDeleted: boolean;
    deletedAt: Date | null;
}

const teacherSchema=new Schema<ITeacher>(
    {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeId: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    joiningDate: { type: Date, default: Date.now },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Teacher=model<ITeacher>('Teacher', teacherSchema); 