import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import { errorHandler } from './middleware/errorHandler';
import teacherRoutes from './routes/teacher.routes';
import admissionRoutes from './routes/admission.routes';
import studentRoutes from './routes/student.routes';
import classRoutes from './routes/class.routes';
import subjectRoutes from './routes/subject.routes';
import attendanceRoutes from './routes/attendance.routes';
import marksRoutes from './routes/marks.routes';
import holidayRoutes from './routes/holiday.routes';
import leaveRoutes from './routes/leave.routes';
import teacherPortalRoutes from './routes/teacherPortal.routes';
import studentPortalRoutes from './routes/studentPortal.routes';
import classOverviewRoutes from './routes/classOverview.routes';
import teacherAttendanceRoutes from './routes/teacherAttendance.routes';

const app: Application = express();

//order matters for middleware so cors then json then routes then error handler

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});


app.use('/api/auth', authRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/teacher-attendance', teacherAttendanceRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/holidays', holidayRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/teacher-portal', teacherPortalRoutes);
app.use('/api/student-portal', studentPortalRoutes);
app.use('/api/class-overview', classOverviewRoutes);
app.use('/api/class-overview', classOverviewRoutes);
app.use(errorHandler);

export default app;