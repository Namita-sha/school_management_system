import { CalendarCheck, FileText } from 'lucide-react';
import DashboardHome from '../components/DashboardHome';

export default function StudentDashboard() {
  return (
    <DashboardHome
      title="Student Dashboard"
      links={[
        { to: '/student/attendance', label: 'My Attendance', text: 'See your attendance record.', icon: CalendarCheck },
        { to: '/student/marks', label: 'My Marks', text: 'See your exam marks and percentage.', icon: FileText },
      ]}
    />
  );
}