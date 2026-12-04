import { Link } from 'react-router-dom';
import { school } from '../config/school';

const highlights = [
  { value: '1 to 12', label: 'Classes' },
  { value: '3', label: 'Role-based portals' },
  { value: 'Online', label: 'Admissions' },
  { value: 'Daily', label: 'Attendance tracking' },
];

const steps = [
  {
    title: 'Fill the form',
    text: 'Submit the online admission form with the student and guardian details.',
  },
  {
    title: 'School reviews it',
    text: 'The principal reviews your application and approves or rejects it.',
  },
  {
    title: 'Get your login',
    text: 'If approved, you receive an admission number and login details for the student portal.',
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center md:py-24">
          <h1 className="font-serif text-4xl md:text-5xl">{school.name}</h1>
          <p className="mt-4 text-lg text-white/80">{school.tagline}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/admission"
              className="rounded-lg bg-accent px-6 py-3 font-medium text-brand-dark"
            >
              Apply for admission
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-white/60 px-6 py-3 font-medium text-white hover:bg-white/10"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-center md:grid-cols-4">
          {highlights.map((item) => (
            <div key={item.label}>
              <p className="font-serif text-2xl text-brand">{item.value}</p>
              <p className="text-sm text-muted">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h2 className="font-serif text-3xl text-brand">About our school</h2>
        <p className="mt-4 text-muted">
          {school.name} provides schooling from {school.classes.toLowerCase()}, with a focus on steady learning and
          good habits. Our management portal lets the school office, teachers and students handle attendance, marks and
          leave in one place.
        </p>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-serif text-3xl text-brand">How admission works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-lg border border-line p-6 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-accent font-medium text-brand-dark">
                  {index + 1}
                </div>
                <h3 className="mt-4 font-serif text-xl text-brand">{step.title}</h3>
                <p className="mt-2 text-sm text-muted">{step.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/admission" className="rounded-lg bg-accent px-6 py-3 font-medium text-brand-dark">
              Start your application
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}