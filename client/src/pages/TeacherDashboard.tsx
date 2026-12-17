import { BookOpen, CalendarCheck, FileText, GraduationCap, ListChecks, UserCheck, Users } from 'lucide-react';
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
      ]}
    />
  );
}
