import {Route,Routes} from "react-router-dom";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import ChangePasswordPage from "../pages/ChangePasswordPage";
import PrincipalDashboard from '../pages/PrincipalDashboard';
import TeacherDashboard from '../pages/TeacherDashboard';
import StudentDashboard from '../pages/StudentDashboard';
import PortalLayout from '../components/PortalLayout';
import ProtectedRoute from './ProtectedRoute';
import TeachersPage from '../pages/TeachersPage';
import AdmissionFormPage from '../pages/AdmissionFormPage';
import PublicLayout from '../components/PublicLayout';
import PortalSelectPage from '../pages/PortalSelectPage';
import AdmissionsPage from '../pages/AdmissionsPage';
import StudentsPage from '../pages/StudentsPage';
import MarkAttendancePage from '../pages/MarkAttendancePage';
import MyAttendancePage from '../pages/MyAttendancePage';
import MyMarksPage from '../pages/MyMarksPage';
import EnterMarksPage from '../pages/EnterMarksPage';
import HolidaysPage from '../pages/HolidaysPage';
import LeavesPage from '../pages/LeavesPage';
import LeaveRequestsPage from '../pages/LeaveRequestsPage';
import SubjectsPage from '../pages/SubjectsPage';
import MarksOverviewPage from '../pages/MarksOverviewPage';
import ExamResultsPage from '../pages/ExamResultsPage';
import AttendanceReportsPage from '../pages/AttendanceReportsPage';
import MyStudentsPage from '../pages/MyStudentsPage';
import MySubjectsPage from '../pages/MySubjectsPage';
import TeacherMarksListPage from '../pages/TeacherMarksListPage';
import MyClassPage from '../pages/MyClassPage';
import StudentSubjectsPage from '../pages/StudentSubjectsPage';
import MyCalendarPage from '../pages/MyCalendarPage';
import ClassOverviewPage from '../pages/ClassOverviewPage';
import HolidayCalendarPage from '../pages/HolidayCalendarPage';
import TeacherAttendancePage from '../pages/TeacherAttendancePage';
import MyTeacherAttendancePage from '../pages/MyTeacherAttendancePage';

export default function AppRoutes() {
  return (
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
  );
}