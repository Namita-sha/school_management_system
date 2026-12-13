import { ClipboardList, GraduationCap, Users } from 'lucide-react';
import DashboardHome from '../components/DashboardHome';

export default function PrincipalDashboard() {
  return (
    <DashboardHome
      title="Principal Dashboard"
      links={[
        { to: '/principal/teachers', label: 'Teachers', text: 'Add, edit and manage teachers.', icon: Users },
        { to: '/principal/admissions', label: 'Admissions', text: 'Review and approve applications.', icon: ClipboardList },
        { to: '/principal/students', label: 'Students', text: 'View and manage students.', icon: GraduationCap },
      ]}
    />
  );
}