import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  '/images/hero-1.jpg',
  '/images/hero-2.jpg',
  '/images/hero-3.jpg',
  '/images/hero-4.jpg',
];

const AUTOPLAY_MS = 5000;

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = () => setCurrent((i) => (i + 1) % slides.length);
  const prev = () => setCurrent((i) => (i - 1 + slides.length) % slides.length);

  // Autoplay
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(
      () => setCurrent((i) => (i + 1) % slides.length),
      AUTOPLAY_MS
    );
    return () => clearTimeout(timer);
  }, [current, paused]);

  // Keyboard arrows
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') setCurrent((i) => (i + 1) % slides.length);
      if (e.key === 'ArrowLeft') setCurrent((i) => (i - 1 + slides.length) % slides.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section
      className="relative h-[80vh] min-h-130 overflow-hidden bg-sky-deep"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides */}
      {slides.map((image, index) => (
        <div
          key={image}
          aria-hidden={index !== current}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
            index === current ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            backgroundImage: `url(${image}), linear-gradient(135deg, #075985, #38BDF8)`,
          }}
        />
      ))}

      {/* Headline, top centre */}
      <div className="absolute inset-x-0 top-10 px-4 text-center">
        <h1 className="mx-auto max-w-3xl font-display text-2xl text-white drop-shadow-lg md:text-4xl">
          Where Every Child Dreams Something Extraordinary
        </h1>
      </div>

      {/* Arrows */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/20 p-3 text-white backdrop-blur transition-colors hover:bg-white/40 md:block"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/20 p-3 text-white backdrop-blur transition-colors hover:bg-white/40 md:block"
      >
        <ChevronRight size={24} />
      </button>

      {/* Button and dots, bottom centre */}
      <div className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-5">
        <Link
          to="/admission"
          className="rounded-md bg-white px-7 py-3 font-medium text-sky-deep shadow-lg transition-colors hover:bg-sky-mist"
        >
          Apply for Admission
        </Link>
        <div className="flex gap-2">
          {slides.map((image, index) => (
            <button
              key={image}
              onClick={() => setCurrent(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2 rounded-full transition-all ${
                index === current ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}