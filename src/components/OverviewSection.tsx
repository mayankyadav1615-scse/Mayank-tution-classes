import { ArrowRight } from 'lucide-react';
import { SafeImage } from './SafeImage';
import type { BookStream, NavSection } from '../types';

interface OverviewSectionProps {
  totalCatalogBooks: number;
  onNavigate: (section: NavSection) => void;
  onSelectStream: (stream: BookStream) => void;
  onOpenExam: (examId: string) => void;
}

const STREAM_SHOWCASE: {
  title: string;
  subtitle: string;
  description: string;
  stream: BookStream;
  image: string;
  alt: string;
}[] = [
  {
    title: 'Science (PCM & PCB)',
    subtitle: 'Classes 11–12 · JEE & NEET Track',
    description:
      'Physics, Chemistry, Mathematics, and Biology built from NCERT fundamentals through H.C. Verma numericals and lab concepts.',
    stream: 'Science (PCM)',
    image: '/src/assets/images/stream_science_desk_1798561583867.jpg',
    alt: 'Science study desk with optical glass prism, brass compass, molecular model, and open grid notebook',
  },
  {
    title: 'Commerce',
    subtitle: 'Classes 11–12 · CA, IPMAT & CUET Track',
    description:
      'Accountancy, Microeconomics, Macroeconomics, and Business Studies with practical ledger sets, ratios, and case-study frameworks.',
    stream: 'Commerce',
    image: '/src/assets/images/stream_commerce_desk_1798561583100.jpg',
    alt: 'Commerce study desk with cloth-bound ledger notebook, fountain pen, ruler, and calculator',
  },
  {
    title: 'Humanities',
    subtitle: 'Classes 11–12 · UPSC, CLAT & Design Track',
    description:
      'History, Political Science, Geography, Psychology, and English Core curated for source-based board writing and national exams.',
    stream: 'Humanities',
    image: '/src/assets/images/stream_humanities_desk_1798561584815.jpg',
    alt: 'Humanities reading table with linen hardcover history books, brass globe, glasses, and open journal',
  },
];

export function OverviewSection({
  totalCatalogBooks,
  onNavigate,
  onSelectStream,
  onOpenExam,
}: OverviewSectionProps) {
  return (
    <div className="space-y-16 md:space-y-24 pb-20">
      {/* Hero Split — Balanced 2 columns with items-stretch */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-10 md:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-blue-700 mb-4">
                Mayank Tuition Classes · Academic Portal
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-semibold tracking-tight text-gray-900 mb-6">
                Structured study from Class 6 to competitive success.
              </h1>
              <p className="text-base md:text-lg text-gray-600 leading-relaxed max-w-xl mb-8">
                One disciplined workspace combining a complete CBSE Class 6–12 library desk, stream-by-stream NCERT study guides, realistic Indian career roadmaps, and timed mock tests.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Library Desk</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenExam('jee-main')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Start Mock Test</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[300px] lg:min-h-[420px]">
            <div className="relative h-full w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
              <SafeImage
                src="/src/assets/images/hero_study_hall_1798561582489.jpg"
                alt="Sunlit modern Indian academic library and study hall with wooden bookshelves and students studying"
                fallbackTitle="Mayank Tuition Classes Study Library"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 md:p-6">
                <p className="text-sm font-medium text-white">
                  Quiet Reading Hall &amp; Guided Mentorship
                </p>
                <p className="text-xs text-gray-200 mt-0.5">
                  NCERT, reference editions, and weekly exam review desks
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column unboxed stat strip below the hero */}
        <div className="mt-12 md:mt-16 pt-8 border-t border-gray-200 grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8">
          <div>
            <p className="font-mono-tabular text-2xl md:text-3xl font-semibold text-gray-900">
              6th – 12th
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Complete CBSE class coverage
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl md:text-3xl font-semibold text-gray-900">
              {totalCatalogBooks}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Cataloged NCERT &amp; reference books
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl md:text-3xl font-semibold text-gray-900">
              16
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Step-by-step career roadmaps
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl md:text-3xl font-semibold text-gray-900">
              7
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Timed board &amp; entrance mock exams
            </p>
          </div>
        </div>
      </section>

      {/* Senior Secondary Streams Showcase */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1.5">
              Academic Streams
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-gray-900">
              Pick a stream to explore books and chapters
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className="text-sm font-medium text-blue-700 hover:text-blue-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Browse all classes</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STREAM_SHOWCASE.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelectStream(item.stream)}
              className="group text-left bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col hover:border-blue-300 transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
                <SafeImage
                  src={item.image}
                  alt={item.alt}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">{item.subtitle}</p>
                  <h3 className="font-display text-xl font-semibold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 mt-5">
                  <span>View stream books</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Editorial Three Pillars */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="border-t border-gray-200 pt-14 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-gray-900 mb-2">
                01. Library Management Desk
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-5">
                Search by class, stream, ISBN, or rack number. Issue books for 14-day loans, track due dates and overdue fines automatically, and manage live stock from the Librarian Desk.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-sm font-medium text-gray-900 hover:text-blue-700 inline-flex items-center gap-1.5 cursor-pointer w-fit"
            >
              <span>Manage books</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-gray-900 mb-2">
                02. Career Path Guidance
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-5">
                Take a quick 4-question stream finder, inspect eligibility and entrance timelines for 16 careers across India, and bookmark target roadmaps to your student desk.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="text-sm font-medium text-gray-900 hover:text-blue-700 inline-flex items-center gap-1.5 cursor-pointer w-fit"
            >
              <span>Explore careers</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-gray-900 mb-2">
                03. Competitive Mock Tests
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-5">
                Practise JEE Main, NEET UG, CUET, NDA, CLAT, CA Foundation, and CBSE Class 10 sets with a countdown timer, question palette, negative marking, and worked explanations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mocks')}
              className="text-sm font-medium text-gray-900 hover:text-blue-700 inline-flex items-center gap-1.5 cursor-pointer w-fit"
            >
              <span>Open test series</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Mentorship Note */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="bg-white border border-gray-200 rounded-xl p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-gray-500 mb-2">
              Led by Mayank Yadav
            </p>
            <h2 className="font-display text-2xl font-semibold text-gray-900 mb-3">
              Built for disciplined daily progress at Mayank Tuition Classes
            </h2>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              Every textbook outline, formula note, and mock test mirrors the CBSE NCERT progression from Class 6 foundation through Class 12 boards and national entrance exams. Sign in to save chapter notes, track borrowed books, and review your test history.
            </p>
            <div className="mt-5 pt-5 border-t border-gray-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-700">
              <span className="font-medium text-gray-900">Support:</span>
              <a
                href="mailto:mayankyadav1615@gmail.com"
                className="hover:text-blue-700 underline-offset-4 hover:underline whitespace-nowrap"
              >
                mayankyadav1615@gmail.com
              </a>
              <span aria-hidden="true" className="text-gray-300 hidden sm:inline">·</span>
              <a
                href="tel:7906547699"
                className="font-mono-tabular hover:text-blue-700 underline-offset-4 hover:underline whitespace-nowrap"
              >
                7906547699
              </a>
              <span aria-hidden="true" className="text-gray-300 hidden sm:inline">·</span>
              <a
                href="https://instagram.com/mayankyadav816"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-700 underline-offset-4 hover:underline whitespace-nowrap"
              >
                Instagram: @mayankyadav816
              </a>
            </div>
          </div>
          <div className="shrink-0 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="px-4 py-2.5 text-sm font-medium text-gray-900 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Take Stream Finder
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mocks')}
              className="px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Practise Now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
