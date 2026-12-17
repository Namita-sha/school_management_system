import { Schema, model, Types } from 'mongoose';
import { ATTENDANCE_STATUSES, AttendanceStatus } from './Attendance';

export interface ITeacherAttendanceRecord {
  teacher: Types.ObjectId;
  status: AttendanceStatus;
}

export interface ITeacherAttendance {
  date: string; // "YYYY-MM-DD"
  records: ITeacherAttendanceRecord[];
  markedBy: Types.ObjectId;
}

const recordSchema = new Schema<ITeacherAttendanceRecord>(
  {
    teacher: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
    status: { type: String, enum: [...ATTENDANCE_STATUSES], required: true },
  },
  { _id: false }
);

const teacherAttendanceSchema = new Schema<ITeacherAttendance>(
  {
    date: { type: String, required: true, unique: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    records: { type: [recordSchema], default: [] },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const TeacherAttendance = model<ITeacherAttendance>('TeacherAttendance', teacherAttendanceSchema);