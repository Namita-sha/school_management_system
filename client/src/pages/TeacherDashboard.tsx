import { CalendarCheck } from 'lucide-react';
import DashboardHome from '../components/DashboardHome';

export default function TeacherDashboard() {
  return (
    <DashboardHome
      title="Teacher Dashboard"
      links={[
        { to: '/teacher/attendance', label: 'Mark Attendance', text: 'Take attendance for your class.', icon: CalendarCheck },
      ]}
    />
  );
}