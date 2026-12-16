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
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRole="teacher" />}>
        <Route element={<PortalLayout />}>
        <Route path="/teacher" element={<TeacherDashboard />} />
        <Route path="/teacher/attendance" element={<MarkAttendancePage />} />
        <Route path="/teacher/marks" element={<EnterMarksPage />} />
        <Route path="/teacher/leaves" element={<LeavesPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route element={<PortalLayout />}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/attendance" element={<MyAttendancePage />} />
        <Route path="/student/marks" element={<MyMarksPage />} />
        <Route path="/student/leaves" element={<LeavesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}