import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';
import { school, publicLinks } from '../config/school';

export default function PublicFooter() {
  return (
    <footer className="bg-sky-deep text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <h2 className="font-display text-2xl">{school.name}</h2>
          <p className="mt-3 max-w-xs text-sm text-white/70">
            Nurturing curious minds, confident voices and strong character.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-sky-bright">
            Quick Links
          </h3>
          <ul className="space-y-3 text-sm">
            {publicLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-white/80 transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/login" className="text-white/80 transition-colors hover:text-white">
                Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-sky-bright">
            Contact
          </h3>
          <ul className="space-y-3 text-sm text-white/80">
            <li className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-sky-bright" />
              {school.address}
            </li>
            <li className="flex gap-3">
              <Phone size={18} className="mt-0.5 shrink-0 text-sky-bright" />
              <a href={`tel:${school.phone.replace(/\s/g, '')}`} className="hover:text-white">
                {school.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail size={18} className="mt-0.5 shrink-0 text-sky-bright" />
              <a href={`mailto:${school.email}`} className="hover:text-white">
                {school.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15 px-4 py-5 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {school.name}. All rights reserved.
      </div>
    </footer>
  );
}