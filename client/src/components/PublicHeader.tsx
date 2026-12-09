import { Link, NavLink } from 'react-router-dom';
import { school, publicLinks } from '../config/school';

export default function PublicHeader() {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="font-serif text-xl text-brand">
          {school.name}
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          {publicLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                isActive ? 'font-medium text-brand' : 'text-muted hover:text-brand'
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/login" className="rounded-lg bg-accent px-4 py-2 font-medium text-brand-dark">
            Login
          </Link>
        </nav>
      </div>
    </header>
  );
}