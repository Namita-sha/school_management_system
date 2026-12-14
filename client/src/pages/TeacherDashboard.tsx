import { CalendarCheck, FileText } from 'lucide-react';
import DashboardHome from '../components/DashboardHome';

export default function TeacherDashboard() {
  return (
    <DashboardHome
      title="Teacher Dashboard"
      links={[
        { to: '/teacher/attendance', label: 'Mark Attendance', text: 'Take attendance for your class.', icon: CalendarCheck },
                { to: '/teacher/marks', label: 'Enter Marks', text: 'Enter and update exam marks for your class.', icon: FileText },
      ]}
    />
  );
}