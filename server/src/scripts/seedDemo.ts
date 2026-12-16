import bcrypt from 'bcrypt';
import mongoose, { Types } from 'mongoose';
import { connectDB } from '../config/db';
import { User } from '../models/User';
import { Teacher } from '../models/Teacher';
import { Student } from '../models/Student';
import { SchoolClass } from '../models/Class';
import { Subject } from '../models/Subject';
import { Attendance, type AttendanceStatus } from '../models/Attendance';
import { Mark } from '../models/Mark';
import { Leave } from '../models/Leave';
import { Holiday } from '../models/Holiday';

const DEMO_PASSWORD = 'Demo@1234';
const GRADES = [5, 6, 7];

const TEACHERS = [
  { uid: 'tch9001', employeeId: 'EMP9001', name: 'Anita Sharma', department: 'Mathematics', code: 'MATH', subject: 'Mathematics' },
  { uid: 'tch9002', employeeId: 'EMP9002', name: 'Rohit Verma', department: 'English', code: 'ENG', subject: 'English' },
  { uid: 'tch9003', employeeId: 'EMP9003', name: 'Meera Nair', department: 'Science', code: 'SCI', subject: 'Science' },
  { uid: 'tch9004', employeeId: 'EMP9004', name: 'Suresh Iyer', department: 'Social Studies', code: 'SOC', subject: 'Social Studies' },
];

const STUDENT_NAMES: Record<number, string[]> = {
  5: ['Aarav Mehta', 'Diya Kapoor', 'Kabir Singh', 'Ishita Rao'],
  6: ['Vihaan Gupta', 'Ananya Das', 'Reyansh Joshi', 'Saanvi Menon'],
  7: ['Arjun Patel', 'Myra Khan', 'Vivaan Reddy', 'Kiara Bose'],
};

const EXAMS = [
  { name: 'Unit Test 1', max: 50 },
  { name: 'Mid Term', max: 100 },
];

const makeRandom = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const must = <T>(value: T, message: string): NonNullable<T> => {
  if (value === null || value === undefined) throw new Error(message);
  return value as NonNullable<T>;
};


const schoolDays = (count: number): string[] => {
  const days: string[] = [];
  const d = new Date();
  while (days.length < count) {
    d.setUTCDate(d.getUTCDate() - 1);
    const dow = d.getUTCDay();
    if (dow !== 0 && dow !== 6) days.push(d.toISOString().slice(0, 10));
  }
  return days.reverse();
};

const dayFromToday = (offset: number): Date => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + offset));
};

const upsertUser = async (uid: string, role: 'teacher' | 'student', passwordHash: string) =>
  must(
    await User.findOneAndUpdate(
      { uid },
      { $setOnInsert: { passwordHash, role, isActive: true, mustChangePassword: false } },
      { upsert: true, new: true }
    ),
    `Could not create user ${uid}`
  );

const run = async (): Promise<void> => {
  await connectDB();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Teachers
  const teacherInfo = [];
  for (const t of TEACHERS) {
    const user = await upsertUser(t.uid, 'teacher', passwordHash);
    const teacher = must(
      await Teacher.findOneAndUpdate(
        { user: user._id },
        {
          $setOnInsert: {
            employeeId: t.employeeId,
            name: t.name,
            department: t.department,
            phone: '9876500000',
          },
        },
        { upsert: true, new: true }
      ),
      `Could not create teacher ${t.uid}`
    );
    teacherInfo.push({ ...t, userId: user._id as Types.ObjectId, teacherId: teacher._id as Types.ObjectId });
  }
  console.log(`Teachers ready: ${teacherInfo.length}`);

  const demoUserIds: Types.ObjectId[] = teacherInfo.map((t) => t.userId);
  const studentUsers: Types.ObjectId[] = [];
  let studentCounter = 9000;
  let attendanceDocs = 0;
  let markRows = 0;

  const days = schoolDays(15);
  const random = makeRandom(2026);

  for (const [gradeIndex, grade] of GRADES.entries()) {
    const classDoc = must(
      await SchoolClass.findOneAndUpdate(
        { grade },
        { $set: { classTeacher: teacherInfo[gradeIndex].teacherId } },
        { new: true }
      ),
      `Class ${grade} not found. Run the classes seed first.`
    );

    // 2. Students of this class
    const students = [];
    for (const name of STUDENT_NAMES[grade]) {
      studentCounter += 1;
      const admissionNumber = `ADM2026-${studentCounter}`;
      const user = await upsertUser(admissionNumber.toLowerCase(), 'student', passwordHash);
      const student = must(
        await Student.findOneAndUpdate(
          { user: user._id },
          {
            $setOnInsert: {
              admissionNumber,
              name,
              dateOfBirth: new Date(Date.UTC(2026 - (grade + 5), 5, 15)),
              schoolClass: classDoc._id,
              guardianName: `Parent of ${name.split(' ')[0]}`,
              phone: '9123400000',
              address: 'Jaipur, Rajasthan',
            },
          },
          { upsert: true, new: true }
        ),
        `Could not create student ${admissionNumber}`
      );
      students.push(student);
      studentUsers.push(user._id as Types.ObjectId);
      demoUserIds.push(user._id as Types.ObjectId);
    }

    // 3. Subjects of this class (one per teacher)
    const subjects = [];
    for (const t of teacherInfo) {
      const subject = must(
        await Subject.findOneAndUpdate(
          { code: `${t.code}-${grade}` },
          { $set: { name: t.subject, schoolClass: classDoc._id, teacher: t.userId, isActive: true } },
          { upsert: true, new: true }
        ),
        `Could not create subject ${t.code}-${grade}`
      );
      subjects.push({ doc: subject, teacherUserId: t.userId });
    }

    // 4. Daily class attendance, marked by the class teacher
    const classTeacherUser = teacherInfo[gradeIndex].userId;
    for (const date of days) {
      const records = students.map((s) => {
        const roll = random();
        const status: AttendanceStatus = roll < 0.85 ? 'present' : roll < 0.95 ? 'absent' : 'late';
        return { student: s._id as Types.ObjectId, status };
      });
      await Attendance.updateOne(
        { schoolClass: classDoc._id, subject: null, date },
        { $set: { records, markedBy: classTeacherUser } },
        { upsert: true }
      );
      attendanceDocs += 1;
    }

    // 5. Marks: every student, every subject, every exam
    const operations = [];
    for (const s of students) {
      for (const sub of subjects) {
        for (const exam of EXAMS) {
          const marksObtained = Math.round(exam.max * (0.55 + random() * 0.43));
          operations.push({
            updateOne: {
              filter: { student: s._id, subject: sub.doc._id, examName: exam.name },
              update: {
                $set: {
                  schoolClass: classDoc._id,
                  maxMarks: exam.max,
                  marksObtained,
                  markedBy: sub.teacherUserId,
                },
              },
              upsert: true,
            },
          });
        }
      }
    }
    await Mark.bulkWrite(operations);
    markRows += operations.length;
  }

  console.log(`Students ready: ${studentUsers.length}`);
  console.log(`Attendance days saved: ${attendanceDocs}, marks saved: ${markRows}`);

  // 6. Leave requests (only if the demo users have none yet)
  if ((await Leave.countDocuments({ applicant: { $in: demoUserIds } })) === 0) {
    const principal = await User.findOne({ role: 'principal' });
    await Leave.create([
      { applicant: studentUsers[0], applicantRole: 'student', fromDate: dayFromToday(2), toDate: dayFromToday(3), reason: 'Family function' },
      { applicant: teacherInfo[1].userId, applicantRole: 'teacher', fromDate: dayFromToday(5), toDate: dayFromToday(5), reason: 'Medical appointment' },
      {
        applicant: studentUsers[5], applicantRole: 'student', fromDate: dayFromToday(-4), toDate: dayFromToday(-3),
        reason: 'Fever', status: 'approved', reviewedBy: principal?._id, reviewNote: 'Get well soon', reviewedAt: new Date(),
      },
      {
        applicant: studentUsers[9], applicantRole: 'student', fromDate: dayFromToday(7), toDate: dayFromToday(9),
        reason: 'Trip with family', status: 'rejected', reviewedBy: principal?._id, reviewNote: 'Exams are close', reviewedAt: new Date(),
      },
    ]);
    console.log('Demo leave requests created: 4');
  }
   
  const principalUser = must(
    await User.findOne({ role: 'principal' }),
    'Principal not found. Run the principal seed first.'
  );
  const HOLIDAYS = [
    { title: 'Republic Day', date: '2026-01-26', description: 'National holiday' },
    { title: 'Independence Day', date: '2026-08-15', description: 'National holiday' },
    { title: 'Gandhi Jayanti', date: '2026-10-02', description: 'National holiday' },
    { title: 'Christmas', date: '2026-12-25', description: 'School closed' },
    { title: "New Year's Day", date: '2027-01-01', description: 'School closed' },
    { title: 'Makar Sankranti', date: '2027-01-14', description: 'Kite festival' },
    { title: 'Republic Day', date: '2027-01-26', description: 'National holiday' },
  ];
  for (const h of HOLIDAYS) {
    await Holiday.updateOne(
      { title: h.title, date: new Date(`${h.date}T00:00:00.000Z`) },
      { $setOnInsert: { description: h.description, createdBy: principalUser._id } },
      { upsert: true }
    );
  }
  console.log(`Holidays ready: ${HOLIDAYS.length}`);
  console.log('\nDemo logins (password for all demo accounts: ' + DEMO_PASSWORD + ')');
  console.log('Teachers: tch9001 to tch9004');
  console.log('Students: adm2026-9001 to adm2026-9012');
};

run()
  .catch((error) => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());