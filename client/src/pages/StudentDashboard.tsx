import { BookOpen ,Calendar, CalendarCheck, CalendarDays, CalendarRange, FileText , Plane  } from 'lucide-react';
import DashboardHome from '../components/DashboardHome';

export default function StudentDashboard() {
  return (
    <DashboardHome
      title="Student Dashboard"
      links={[
        { to: '/student/subjects', label: 'My Subjects', text: 'Subjects of your class and their teachers.', icon: BookOpen },
        { to: '/student/attendance', label: 'My Attendance', text: 'See your attendance record.', icon: CalendarCheck },
        { to: '/student/calendar', label: 'Attendance Calendar', text: 'Month view with holidays.', icon: CalendarRange },
        { to: '/student/marks', label: 'My Marks', text: 'Marks by exam and subject.', icon: FileText },
        { to: '/student/holidays', label: 'Holidays', text: 'School holidays this year.', icon: CalendarDays },
        { to: '/student/holiday-calendar', label: 'Holiday calendar', text: 'Month view of holidays.', icon: Calendar },
        { to: '/student/leaves', label: 'Leaves', text: 'Apply for leave and track your requests.', icon: Plane },
      ]}
    />
  );
}