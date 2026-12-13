import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { school } from '../config/school';

const slides = [
    { image: '/images/hero-1.jpg', caption: 'Our Campus' },
    { image: '/images/hero-2.jpg', caption: 'Classrooms & Learning' },
    { image: '/images/hero-3.jpg', caption: 'Sports & Play' },
    { image: '/images/hero-4.jpg', caption: 'Campus Life' },
];

const AUTOPLAY_MS = 5000;
export default function HeroSlider() {
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);

    const next = () => setCurrent((i) => (i + 1) % slides.length);
    const prev = () => setCurrent((i) => (i - 1 + slides.length) % slides.length);

    useEffect(() => {
        if (paused) return;
        const timer = setTimeout(
            () => setCurrent((i) => (i + 1) % slides.length),
            AUTOPLAY_MS
        );
        return () => clearTimeout(timer);
    }, [current, paused]);

    return (
        <section
            className="relative h-[80vh] min-h-130 overflow-hidden bg-sky-deep"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >

            {slides.map((slide, index) => (
                <div
                    key={slide.image}
                    aria-hidden={index !== current}
                    className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${index === current ? 'opacity-100' : 'opacity-0'
                        }`}
                    style={{
                        backgroundImage: `url(${slide.image}), linear-gradient(135deg, #075985, #38BDF8)`,
                    }}
                />
            ))}

            <div className="absolute inset-0 bg-linear-to-r from-sky-deep/85 via-sky-deep/50 to-transparent" />

            <div className="relative mx-auto flex h-full max-w-6xl items-center px-4">
                <div className="max-w-2xl text-white">
                    <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-bright">
                        {school.name}
                    </p>
                    <h1 className="mt-4 font-display text-4xl leading-tight md:text-6xl">
                        Where Every Child Dreams Something Extraordinary
                    </h1>
                    <p className="mt-5 max-w-xl text-lg text-white/85">{school.tagline}</p>

                    <div className="mt-8 flex flex-wrap gap-4">
                        <Link
                            to="/admission"
                            className="rounded-md bg-white px-7 py-3 font-medium text-sky-deep transition-colors hover:bg-sky-mist"
                        >
                            Apply for Admission
                        </Link>
                        <a
                            href="#campus"
                            className="rounded-md border border-white/70 px-7 py-3 font-medium text-white transition-colors hover:bg-white/15"
                        >
                            Visit Campus
                        </a>
                    </div>
                </div>
            </div>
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

            {/* Caption and dots */}
            <div className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-3">
                <p className="text-sm tracking-wide text-white/90">{slides[current].caption}</p>
                <div className="flex gap-2">
                    {slides.map((slide, index) => (
                        <button
                            key={slide.image}
                            onClick={() => setCurrent(index)}
                            aria-label={`Go to slide ${index + 1}`}
                            className={`h-2 rounded-full transition-all ${index === current ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}