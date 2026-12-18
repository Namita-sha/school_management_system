import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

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
useDocumentTitle('Choose portal');
  return (
        <div className="relative overflow-hidden">
        <img src="/images/login.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
    
      <div className="absolute inset-0 bg-sky-deep/10" />
      <div className="relative mx-auto max-w-5xl px-4 py-12">
      <div className="text-center">
        <h1 className="font-display text-3xl text-sky-deep md:text-4xl">Management Portal</h1>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {portals.map((portal) => (
          <Link
            key={portal.key}
            to={`/login/${portal.key}`}
            className="flex flex-col items-center rounded-xl border border-white/40 bg-white/10 p-6 text-center shadow-lg backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/25 hover:shadow-xl"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-main font-display text-2xl text-white">
              {portal.title[0]}
            </div>
            <h2 className="mt-4 font-display text-xl text-white">{portal.title}</h2>
            <p className="mt-2 flex-1 text-sm text-white">{portal.text}</p>
            <span className="mt-5 w-full rounded-md bg-sky-main px-4 py-2 text-sm font-medium text-white">
              {portal.button}
            </span>
          </Link>
        ))}
      </div>
    </div>
    </div>
  );
}