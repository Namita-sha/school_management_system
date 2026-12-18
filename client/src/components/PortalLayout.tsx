import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, CalendarCheck, CalendarDays, ClipboardList, CalendarRange, FileText, GraduationCap, LayoutDashboard, ListChecks, Users, Plane, Trophy, School, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types/auth';
import ErrorBoundary from './ErrorBoundary';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { Suspense } from 'react';

const menus: Record<Role, { to: string; label: string; icon: typeof LayoutDashboard }[]> = {
  principal: [{ to: '/principal', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/principal/teachers', label: 'Teachers', icon: Users },
  { to: '/principal/admissions', label: 'Admissions', icon: ClipboardList },
  { to: '/principal/students', label: 'Students', icon: GraduationCap },
  { to: '/principal/classes', label: 'Classes', icon: School },
  { to: '/principal/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/principal/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/principal/teacher-attendance', label: 'Teacher attendance', icon: UserCheck },
  { to: '/principal/marks', label: 'Marks', icon: FileText },
  { to: '/principal/results', label: 'Exam results', icon: Trophy },
  { to: '/principal/holidays', label: 'Holidays', icon: CalendarDays },
  { to: '/principal/holiday-calendar', label: 'Holiday calendar', icon: Calendar },
  { to: '/principal/leaves', label: 'Leave requests', icon: Plane },],
  teacher: [
    { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/teacher/class', label: 'My class', icon: GraduationCap },
    { to: '/teacher/students', label: 'Students', icon: Users },
    { to: '/teacher/subjects', label: 'Subjects', icon: BookOpen },
    { to: '/teacher/attendance', label: 'Attendance', icon: CalendarCheck },
    { to: '/teacher/my-attendance', label: 'My attendance', icon: UserCheck },
    { to: '/teacher/marks', label: 'Enter marks', icon: FileText },
    { to: '/teacher/marks-list', label: 'Marks list', icon: ListChecks },
    { to: '/teacher/holidays', label: 'Holidays', icon: CalendarDays },
    { to: '/teacher/holiday-calendar', label: 'Holiday calendar', icon: Calendar },
    { to: '/teacher/leaves', label: 'Leaves', icon: Plane },
    { to: '/teacher/leave-requests', label: 'Student leaves', icon: ClipboardList },
  ],
  student: [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/subjects', label: 'Subjects', icon: BookOpen },
    { to: '/student/attendance', label: 'My Attendance', icon: CalendarCheck },
    { to: '/student/calendar', label: 'Attendance calendar', icon: CalendarRange },
    { to: '/student/marks', label: 'My Marks', icon: FileText },
    { to: '/student/holidays', label: 'Holidays', icon: CalendarDays },
    { to: '/student/holiday-calendar', label: 'Holiday calendar', icon: Calendar },
    { to: '/student/leaves', label: 'Leaves', icon: Plane },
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
  const location = useLocation();
  const current = user
    ? (menus[user.role].find((m) => m.to === location.pathname) ??
      menus[user.role].find((m) => m.to !== `/${user.role}` && location.pathname.startsWith(`${m.to}/`)))
    : undefined;
  useDocumentTitle(current && user ? `${current.label} - ${roleLabel[user.role]}` : undefined);
  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-sky-deep text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <span className="font-display text-xl font-semibold text-white">Greenfield School</span>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
              {roleLabel[user.role]}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-md bg-white px-4 py-2 text-sm font-medium text-sky-deep transition-colors hover:bg-sky-mist"
            >
              Logout
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto border-t border-white/10 px-4">
          {menus[user.role].map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === `/${user.role}`}
              className={({ isActive }) =>
                `flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${isActive
                  ? 'border-sky-bright text-white'
                  : 'border-transparent text-white/70 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl p-6">
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<p className="text-muted">Loading...</p>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}