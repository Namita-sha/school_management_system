import {
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  FileText,
  GraduationCap,
  Plane,
  School,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import DashboardHome from '../components/DashboardHome';

export default function PrincipalDashboard() {
  return (
    <DashboardHome
      title="Principal Dashboard"
      links={[
        { to: '/principal/teachers', label: 'Teachers', text: 'Add, edit and manage teachers.', icon: Users },
        { to: '/principal/admissions', label: 'Admissions', text: 'Review and approve applications.', icon: ClipboardList },
        { to: '/principal/students', label: 'Students', text: 'View and manage students.', icon: GraduationCap },
        { to: '/principal/classes', label: 'Classes', text: 'Class overview and class teachers.', icon: School },
        { to: '/principal/subjects', label: 'Subjects', text: 'Add subjects and assign teachers.', icon: BookOpen },
        { to: '/principal/attendance', label: 'Attendance', text: 'School, class and student attendance reports.', icon: CalendarCheck },
        { to: '/principal/teacher-attendance', label: 'Teacher attendance', text: 'Mark and review teacher attendance.', icon: UserCheck },
        { to: '/principal/marks', label: 'Marks', text: 'Filter and review all marks.', icon: FileText },
        { to: '/principal/results', label: 'Exam results', text: 'Class results with ranks.', icon: Trophy },
        { to: '/principal/holidays', label: 'Holidays', text: 'Manage the school holidays.', icon: CalendarDays },
        { to: '/principal/holiday-calendar', label: 'Holiday calendar', text: 'Month view of holidays.', icon: Calendar },
        { to: '/principal/leaves', label: 'Leave requests', text: 'Approve or reject leave.', icon: Plane },
      ]}
    />
  );
}