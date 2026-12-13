import { Palette, Trophy, Flag } from 'lucide-react';

const items = [
  {
    icon: Palette,
    title: 'Arts, Music & Performing Arts',
    text: 'Stage plays, choir, dance and art exhibitions where every child finds their voice.',
    image: '/images/talent-1.jpg',
    span: 'sm:col-span-2 lg:row-span-2',
  },
  {
    icon: Trophy,
    title: 'Sports & Physical Development',
    text: 'Teams, training and fitness that build strength and teamwork.',
    image: '/images/talent-2.jpg',
    span: 'lg:col-span-2',
  },
  {
    icon: Flag,
    title: 'Leadership & Entrepreneurship',
    text: 'Student councils, clubs and mini ventures that grow future leaders.',
    image: '/images/talent-3.jpg',
    span: 'lg:col-span-2',
  },
];

export default function TalentSection() {
  return (
    <section id="talent" className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-main">
            Beyond the Classroom
          </p>
          <h2 className="mt-3 font-display text-3xl text-sky-deep md:text-5xl">
            Every Talent Deserves a Stage
          </h2>
          <p className="mt-4 text-muted">
            Arts, sports and leadership. We help each child discover what they love and get better at it.
          </p>
        </div>

        <div className="mt-14 grid auto-rows-60 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.title}
              className={`group relative overflow-hidden rounded-xl bg-sky-deep ${item.span}`}
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{
                  backgroundImage: `url(${item.image}), linear-gradient(135deg, #075985, #38BDF8)`,
                }}
              />
              <div className="absolute inset-0 bg-linear-to-t from-sky-deep/90 via-sky-deep/30 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <item.icon size={26} className="text-sky-bright" />
                <h3 className="mt-3 font-display text-xl">{item.title}</h3>
                <span className="mt-2 block h-0.5 w-0 bg-sky-bright transition-all duration-300 group-hover:w-12" />
                <p className="mt-2 text-sm text-white/85">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}