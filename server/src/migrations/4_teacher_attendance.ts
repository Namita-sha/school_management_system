import { Types } from 'mongoose';
import { User } from '../models/User';
import { Teacher } from '../models/Teacher';
import { Holiday } from '../models/Holiday';
import { TeacherAttendance } from '../models/TeacherAttendance';
import type { AttendanceStatus } from '../models/Attendance';
import { makeRandom, schoolDays } from './3_demo_data';

const DEMO_EMPLOYEE_IDS = ['EMP9001', 'EMP9002', 'EMP9003', 'EMP9004'];

export const seedTeacherAttendance = async (): Promise<void> => {
  const principal = await User.findOne({ role: 'principal' });
  if (!principal) throw new Error('Principal not found. Run the principal step first.');

  const teachers = await Teacher.find({
    employeeId: { $in: DEMO_EMPLOYEE_IDS },
    isDeleted: false,
  }).select('_id');
  if (teachers.length === 0) throw new Error('Demo teachers not found. Run the demo data step first.');

  const holidays = await Holiday.find().select('date').lean();
  const holidayDates = new Set(holidays.map((h) => new Date(h.date).toISOString().slice(0, 10)));

  const random = makeRandom(2027);
  let created = 0;

  for (const date of schoolDays(15)) {
    if (holidayDates.has(date)) continue;

    const records = teachers.map((t) => {
      const roll = random();
      const status: AttendanceStatus = roll < 0.85 ? 'present' : roll < 0.95 ? 'absent' : 'late';
      return { teacher: t._id as Types.ObjectId, status };
    });

    const result = await TeacherAttendance.updateOne(
      { date },
      { $setOnInsert: { records, markedBy: principal._id } },
      { upsert: true }
    );
    if (result.upsertedCount > 0) created += 1;
  }

  console.log(`Teacher attendance days created: ${created}`);
};