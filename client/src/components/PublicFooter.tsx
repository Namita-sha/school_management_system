import { Link } from 'react-router-dom';
import { school, publicLinks } from '../config/school';

export default function PublicFooter() {
  return (
    <footer className="bg-brand text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <h2 className="font-serif text-xl">{school.name}</h2>
          <p className="mt-2 text-sm text-white/70">{school.tagline}</p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-white/70">Quick links</h3>
          <ul className="space-y-2 text-sm">
            {publicLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/login" className="hover:underline">
                Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-white/70">Contact</h3>
          <ul className="space-y-2 text-sm">
            <li>{school.address}</li>
            <li>{school.phone}</li>
            <li>{school.email}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/20 px-4 py-4 text-center text-xs text-white/70">
        © {new Date().getFullYear()} {school.name}. All rights reserved.
      </div>
    </footer>
  );
}