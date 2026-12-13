import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { school } from '../config/school';

type Item = { label?: string; text: string };

const tabs: { id: string; label: string; title: string; items: Item[] }[] = [
  {
    id: 'why',
    label: 'Why Choose Us',
    title: 'Why choose our school?',
    items: [
      { text: 'Individual attention in small, caring classes' },
      { text: 'Strong academics with project-based learning' },
      { text: 'Sports, arts and leadership activities for every child' },
      { text: 'A safe, green campus with experienced teachers' },
      { text: 'Global exposure and personal development programmes' },
    ],
  },
  {
    id: 'eligibility',
    label: 'Eligibility',
    title: 'Eligibility and age criteria',
    items: [
      { label: 'Class 1', text: 'Child must be 6 years old on 31 March of the admission year' },
      { label: 'Classes 2 to 10', text: 'Pass certificate of the previous class' },
      { label: 'Class 11', text: 'Class 10 marksheet; stream is allotted according to marks' },
      { label: 'Class 12', text: 'Class 11 pass certificate with the same stream' },
    ],
  },
  {
    id: 'procedure',
    label: 'Procedure',
    title: 'Admission procedure',
    items: [
      { label: 'Step 1', text: 'Fill the online admission form with the student and guardian details' },
      { label: 'Step 2', text: 'The principal reviews your application and approves or rejects it' },
      { label: 'Step 3', text: 'If approved, you receive an admission number and the student portal login' },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    title: 'Required documents',
    items: [
      { text: 'Birth certificate of the student' },
      { text: 'Report card of the previous class' },
      { text: 'Transfer certificate (for Classes 2 to 12)' },
      { text: 'Four passport-size photographs' },
      { text: 'Address and ID proof of a parent or guardian' },
    ],
  },
  {
    id: 'fees',
    label: 'Fee Structure',
    title: 'Fee structure',
    items: [
      { label: 'Classes 1 to 5', text: '₹ 30,000 per year' },
      { label: 'Classes 6 to 8', text: '₹ 36,000 per year' },
      { label: 'Classes 9 and 10', text: '₹ 42,000 per year' },
      { label: 'Classes 11 and 12', text: '₹ 48,000 per year' },
      { label: 'Admission fee', text: '₹ 10,000, one time' },
    ],
  },
  {
    id: 'dates',
    label: 'Important Dates',
    title: 'Important dates',
    items: [
      { label: 'Applications open', text: '1 January 2027' },
      { label: 'Last date to apply', text: '28 February 2027' },
      { label: 'Interaction round', text: 'First half of March 2027' },
      { label: 'Results', text: 'End of March 2027' },
      { label: 'New session begins', text: '1 April 2027' },
    ],
  },
];

export default function AdmissionsSection() {
  const [activeId, setActiveId] = useState(tabs[0].id);
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];

  return (
    <section id="admissions" className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-main">Admissions</p>
          <h2 className="mt-3 font-display text-3xl text-sky-deep md:text-5xl">
            Begin Your Child's Journey
          </h2>
          <p className="mt-4 text-muted">Admissions are open for {school.classes}.</p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[16rem_1fr]">
          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveId(tab.id)}
                className={`whitespace-nowrap rounded-lg px-5 py-3 text-left text-sm font-medium transition-colors ${
                  tab.id === activeId
                    ? 'bg-sky-main text-white shadow-md'
                    : 'bg-sky-mist text-sky-deep hover:bg-sky-bright/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="rounded-2xl bg-sky-mist p-6 sm:p-10">
            <h3 className="font-display text-2xl text-sky-deep md:text-3xl">{active.title}</h3>
            <ul className="mt-6 divide-y divide-sky-bright/30">
              {active.items.map((item) =>
                item.label ? (
                  <li key={item.label} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr]">
                    <span className="font-medium text-sky-deep">{item.label}</span>
                    <span className="text-muted">{item.text}</span>
                  </li>
                ) : (
                  <li key={item.text} className="flex gap-3 py-4">
                    <Check size={20} className="mt-0.5 shrink-0 text-sky-main" />
                    <span className="text-muted">{item.text}</span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <Link
            to="/admission"
            className="rounded-md bg-sky-main px-8 py-3 font-medium text-white transition-colors hover:bg-sky-deep"
          >
            Apply Online
          </Link>
          <a
            href={`mailto:${school.email}?subject=School%20visit%20request`}
            className="rounded-md border border-sky-main px-8 py-3 font-medium text-sky-main transition-colors hover:bg-sky-mist"
          >
            Book a School Visit
          </a>
        </div>
      </div>
    </section>
  );
}