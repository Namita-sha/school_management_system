import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

type Props = {
  title: string;
  links: { to: string; label: string; text: string; icon: LucideIcon }[];
  stats?: { label: string; value: string }[];
};
export default function DashboardHome({ title, links, stats }: Props) {

  return (
    <div>
            <div className="relative overflow-hidden rounded-2xl">
        <img src="/images/hero-2.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-r from-sky-deep/85 to-sky-deep/20" />
        <div className="relative p-8 text-white md:p-12">
          <p className="text-sm uppercase tracking-[0.25em] text-white">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <h1 className="mt-2 font-display text-3xl md:text-4xl">{title}</h1>
          <p className="mt-2 text-white/85">Welcome back</p>
        </div>
      </div>

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-line bg-white p-5">
              <p className="font-display text-4xl text-sky-main">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map(({ to, label, text, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="rounded-xl border border-line bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand text-white">
              <Icon size={22} />
            </div>
            <h2 className="mt-4 font-serif text-lg text-brand">{label}</h2>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}