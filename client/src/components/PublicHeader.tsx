import { Link, NavLink } from 'react-router-dom';
import { school } from '../config/school';

const links = [
  { to: '/', label: 'Home' },
  { to: '/admission', label: 'Admission' },
];

export default function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-sky-bright/20 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="truncate font-display text-xl font-semibold text-sky-deep">
          {school.name}
        </Link>

        <nav className="flex items-center gap-5 text-sm sm:gap-8">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `border-b-2 py-1 transition-colors ${
                  isActive
                    ? 'border-sky-main font-medium text-sky-deep'
                    : 'border-transparent text-muted hover:text-sky-main'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/login"
            className="rounded-md bg-sky-main px-5 py-2 font-medium text-white transition-colors hover:bg-sky-deep"
          >
            Login
          </Link>
        </nav>
      </div>
    </header>
  );
}