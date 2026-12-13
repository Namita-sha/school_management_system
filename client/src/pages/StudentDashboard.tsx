import { CalendarCheck } from 'lucide-react';
import DashboardHome from '../components/DashboardHome';

export default function StudentDashboard() {
  return (
    <DashboardHome
      title="Student Dashboard"
      links={[
        { to: '/student/attendance', label: 'My Attendance', text: 'See your attendance record.', icon: CalendarCheck },
      ]}
    />
  );
}