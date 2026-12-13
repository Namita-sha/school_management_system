import { BookOpen, Lightbulb, Cpu, Languages, Puzzle, Award } from 'lucide-react';

const items = [
  {
    icon: BookOpen,
    title: 'Curriculum & Teaching Philosophy',
    text: 'A balanced curriculum taught by caring teachers who focus on understanding, not memorising.',
  },
  {
    icon: Lightbulb,
    title: 'Experiential & Project-Based Learning',
    text: 'Students learn by doing: building, experimenting and presenting real projects every term.',
  },
  {
    icon: Cpu,
    title: 'Technology & STEM',
    text: 'Hands-on labs, coding and robotics that prepare children for a digital future.',
  },
  {
    icon: Languages,
    title: 'Language & Communication',
    text: 'Confident speakers and clear writers, built through reading, debates and public speaking.',
  },
  {
    icon: Puzzle,
    title: 'Critical Thinking & Creativity',
    text: 'Open-ended questions and problem solving that teach children how to think, not what to think.',
  },
  {
    icon: Award,
    title: 'Academic Achievement',
    text: 'Strong foundations, regular guidance and results our students are proud of.',
  },
];

export default function LearningSection() {
  return (
    <section id="learning" className="bg-sky-mist py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-main">Academics</p>
          <h2 className="mt-3 font-display text-3xl text-sky-deep md:text-5xl">
            Learning That Goes Beyond the Textbook
          </h2>
          <p className="mt-4 text-muted">
            From class 1 to 12, we nurture curious minds, confident voices and strong character.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <article
              key={item.title}
              className="group relative overflow-hidden rounded-xl border border-sky-bright/30 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="absolute right-6 top-4 font-display text-6xl text-sky-bright/20">
                0{index + 1}
              </span>

              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-sky-main text-white transition-colors group-hover:bg-sky-deep">
                <item.icon size={24} />
              </div>

              <h3 className="mt-6 font-display text-xl text-sky-deep">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.text}</p>

              <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-sky-bright transition-transform duration-300 group-hover:scale-x-100" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}