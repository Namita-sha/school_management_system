import { Link } from 'react-router-dom';

const portals = [
  {
    key: 'student',
    title: 'Student Portal',
    button: 'Login as Student',
    text: 'View attendance, marks, subjects and holidays, and apply for leave.',
  },
  {
    key: 'teacher',
    title: 'Teacher Portal',
    button: 'Login as Teacher',
    text: 'Mark attendance, enter marks, and manage your class and leave.',
  },
  {
    key: 'principal',
    title: 'Principal Portal',
    button: 'Login as Principal',
    text: 'Manage teachers, students, admissions, subjects, exams and the school calendar.',
  },
];

export default function PortalSelectPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="text-center">
        <h1 className="font-serif text-3xl text-brand">Management Portal</h1>
        <p className="mt-2 text-muted">Choose your portal to sign in.</p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {portals.map((portal) => (
          <Link
            key={portal.key}
            to={`/login/${portal.key}`}
            className="flex flex-col items-center rounded-lg border border-line bg-white p-6 text-center shadow-sm transition hover:border-brand hover:shadow-md"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand font-serif text-2xl text-white">
              {portal.title[0]}
            </div>
            <h2 className="mt-4 font-serif text-xl text-brand">{portal.title}</h2>
            <p className="mt-2 flex-1 text-sm text-muted">{portal.text}</p>
            <span className="mt-5 w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-brand-dark">
              {portal.button}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}