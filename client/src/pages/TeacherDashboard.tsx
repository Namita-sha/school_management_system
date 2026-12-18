import { BookOpen,Calendar ,CalendarDays, CalendarCheck, ClipboardList, FileText, GraduationCap, ListChecks, UserCheck, Users ,Plane } from 'lucide-react';
import DashboardHome from '../components/DashboardHome';

export default function TeacherDashboard() {
  return (
    <DashboardHome
      title="Teacher Dashboard"
      links={[
        { to: '/teacher/class', label: 'My class', text: 'Class attendance report and exam results.', icon: GraduationCap },
        { to: '/teacher/students', label: 'Students', text: 'Students of your class.', icon: Users },
        { to: '/teacher/subjects', label: 'My subjects', text: 'Subjects assigned to you.', icon: BookOpen },
        { to: '/teacher/attendance', label: 'Mark Attendance', text: 'Take attendance for your class.', icon: CalendarCheck },
        { to: '/teacher/marks', label: 'Enter Marks', text: 'Enter and update exam marks.', icon: FileText },
        { to: '/teacher/marks-list', label: 'Marks list', text: 'Review, edit or delete the marks you entered.', icon: ListChecks },
        { to: '/teacher/my-attendance', label: 'My attendance', text: 'Your own attendance, marked by the principal.', icon: UserCheck },
        { to: '/teacher/leave-requests', label: 'Student leaves', text: 'Approve or reject leave requests from your class.', icon: ClipboardList },
        { to: '/teacher/holidays', label: 'Holidays', text: 'School holidays this year.', icon: CalendarDays },
        { to: '/teacher/holiday-calendar', label: 'Holiday calendar', text: 'Month view of holidays.', icon: Calendar },
        { to: '/teacher/leaves', label: 'My leaves', text: 'Apply for your own leave.', icon: Plane },
      ]}
    />
  );
}
