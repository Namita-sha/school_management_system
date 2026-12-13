import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CalendarCheck, ClipboardList, GraduationCap, LayoutDashboard, LogOut, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types/auth';

const menus: Record<Role, { to: string; label: string; icon: typeof LayoutDashboard }[]> = {
  principal: [{ to: '/principal', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/principal/teachers', label: 'Teachers', icon: Users }, 
  { to: '/principal/admissions', label: 'Admissions', icon: ClipboardList },
  { to: '/principal/students', label: 'Students', icon: GraduationCap },],
  teacher: [
  { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/teacher/attendance', label: 'Attendance', icon: CalendarCheck },
],
  student: [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/attendance', label: 'My Attendance', icon: CalendarCheck },
],
};

const roleLabel: Record<Role, string> = {
  principal: 'Principal',
  teacher: 'Teacher',
  student: 'Student',
};

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 bg-brand text-white">
        <div className="border-b border-white/10 px-5 py-5 font-serif text-xl">Greenfield School</div>
        <nav className="mt-4 space-y-1">
          {menus[user.role].map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 border-l-4 px-5 py-2.5 text-sm ${isActive
                  ? 'border-accent bg-brand-dark text-white'
                  : 'border-transparent text-white/70 hover:bg-brand-dark'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-end gap-4 border-b border-line bg-white px-6 py-3">
          <span className="text-sm text-muted">{user.uid}</span>
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
            {roleLabel[user.role]}
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-page"
          >
            <LogOut size={16} />
            Logout
          </button>
        </header>

        <main className="flex-1 p-6">
          <Outlet /> 
        </main>
      </div>
    </div>
  );
}