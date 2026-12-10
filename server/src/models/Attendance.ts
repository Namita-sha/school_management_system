import { Schema, model, Types } from 'mongoose';

export const ATTENDANCE_STATUSES = ['present', 'absent', 'late'] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export interface IAttendanceRecord {
  student: Types.ObjectId;
  status: AttendanceStatus;
}

export interface IAttendance {
  schoolClass: Types.ObjectId;
  subject: Types.ObjectId | null;
  date: string; // "YYYY-MM-DD"
  records: IAttendanceRecord[];
  markedBy: Types.ObjectId;
}

const recordSchema = new Schema<IAttendanceRecord>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    status: { type: String, enum: [...ATTENDANCE_STATUSES], required: true },
  },
  { _id: false }
);

const attendanceSchema = new Schema<IAttendance>(
  {
    schoolClass: { type: Schema.Types.ObjectId, ref: 'SchoolClass', required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'Subject', default: null },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    records: { type: [recordSchema], default: [] },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

attendanceSchema.index({ schoolClass: 1, subject: 1, date: 1 }, { unique: true });

export const Attendance = model<IAttendance>('Attendance', attendanceSchema);