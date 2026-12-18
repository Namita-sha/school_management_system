import { Route, Routes } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import ChangePasswordPage from '../pages/ChangePasswordPage';
import PortalLayout from '../components/PortalLayout';
import ProtectedRoute from './ProtectedRoute';
import AdmissionFormPage from '../pages/AdmissionFormPage';
import PublicLayout from '../components/PublicLayout';
import PortalSelectPage from '../pages/PortalSelectPage';

const PrincipalDashboard = lazy(() => import('../pages/PrincipalDashboard'));
const TeacherDashboard = lazy(() => import('../pages/TeacherDashboard'));
const StudentDashboard = lazy(() => import('../pages/StudentDashboard'));
const TeachersPage = lazy(() => import('../pages/TeachersPage'));
const AdmissionsPage = lazy(() => import('../pages/AdmissionsPage'));
const StudentsPage = lazy(() => import('../pages/StudentsPage'));
const MarkAttendancePage = lazy(() => import('../pages/MarkAttendancePage'));
const MyAttendancePage = lazy(() => import('../pages/MyAttendancePage'));
const MyMarksPage = lazy(() => import('../pages/MyMarksPage'));
const EnterMarksPage = lazy(() => import('../pages/EnterMarksPage'));
const HolidaysPage = lazy(() => import('../pages/HolidaysPage'));
const LeavesPage = lazy(() => import('../pages/LeavesPage'));
const LeaveRequestsPage = lazy(() => import('../pages/LeaveRequestsPage'));
const SubjectsPage = lazy(() => import('../pages/SubjectsPage'));
const MarksOverviewPage = lazy(() => import('../pages/MarksOverviewPage'));
const ExamResultsPage = lazy(() => import('../pages/ExamResultsPage'));
const AttendanceReportsPage = lazy(() => import('../pages/AttendanceReportsPage'));
const MyStudentsPage = lazy(() => import('../pages/MyStudentsPage'));
const MySubjectsPage = lazy(() => import('../pages/MySubjectsPage'));
const TeacherMarksListPage = lazy(() => import('../pages/TeacherMarksListPage'));
const MyClassPage = lazy(() => import('../pages/MyClassPage'));
const StudentSubjectsPage = lazy(() => import('../pages/StudentSubjectsPage'));
const MyCalendarPage = lazy(() => import('../pages/MyCalendarPage'));
const ClassOverviewPage = lazy(() => import('../pages/ClassOverviewPage'));
const HolidayCalendarPage = lazy(() => import('../pages/HolidayCalendarPage'));
const TeacherAttendancePage = lazy(() => import('../pages/TeacherAttendancePage'));
const MyTeacherAttendancePage = lazy(() => import('../pages/MyTeacherAttendancePage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/admission" element={<AdmissionFormPage />} />
          <Route path="/login" element={<PortalSelectPage />} />
        </Route>

        <Route path="/login/:portal" element={<LoginPage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />

        <Route element={<ProtectedRoute allowedRole="principal" />}>
          <Route element={<PortalLayout />}>
            <Route path="/principal" element={<PrincipalDashboard />} />
            <Route path="/principal/teachers" element={<TeachersPage />} />
            <Route path="/principal/admissions" element={<AdmissionsPage />} />
            <Route path="/principal/students" element={<StudentsPage />} />
            <Route path="/principal/holidays" element={<HolidaysPage />} />
            <Route path="/principal/leaves" element={<LeaveRequestsPage />} />
            <Route path="/principal/subjects" element={<SubjectsPage />} />
            <Route path="/principal/marks" element={<MarksOverviewPage />} />
            <Route path="/principal/results" element={<ExamResultsPage />} />
            <Route path="/principal/attendance" element={<AttendanceReportsPage />} />
            <Route path="/principal/teacher-attendance" element={<TeacherAttendancePage />} />
            <Route path="/principal/classes" element={<ClassOverviewPage />} />
            <Route path="/principal/classes/:grade" element={<ClassOverviewPage />} />
            <Route path="/principal/holiday-calendar" element={<HolidayCalendarPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRole="teacher" />}>
          <Route element={<PortalLayout />}>
            <Route path="/teacher" element={<TeacherDashboard />} />
            <Route path="/teacher/attendance" element={<MarkAttendancePage />} />
            <Route path="/teacher/my-attendance" element={<MyTeacherAttendancePage />} />
            <Route path="/teacher/marks" element={<EnterMarksPage />} />
            <Route path="/teacher/leaves" element={<LeavesPage />} />
            <Route path="/teacher/leave-requests" element={<LeaveRequestsPage />} />
            <Route path="/teacher/class" element={<MyClassPage />} />
            <Route path="/teacher/students" element={<MyStudentsPage />} />
            <Route path="/teacher/subjects" element={<MySubjectsPage />} />
            <Route path="/teacher/marks-list" element={<TeacherMarksListPage />} />
            <Route path="/teacher/holidays" element={<HolidaysPage />} />
            <Route path="/teacher/holiday-calendar" element={<HolidayCalendarPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRole="student" />}>
          <Route element={<PortalLayout />}>
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/student/attendance" element={<MyAttendancePage />} />
            <Route path="/student/marks" element={<MyMarksPage />} />
            <Route path="/student/leaves" element={<LeavesPage />} />
            <Route path="/student/holidays" element={<HolidaysPage />} />
            <Route path="/student/subjects" element={<StudentSubjectsPage />} />
            <Route path="/student/calendar" element={<MyCalendarPage />} />
            <Route path="/student/holiday-calendar" element={<HolidayCalendarPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}