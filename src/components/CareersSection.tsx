import { useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  Compass,
  X,
  RotateCcw,
} from 'lucide-react';
import { CAREER_PATHS, STREAM_QUIZ_QUESTIONS } from '../data/careerPaths';
import type { BookmarkItem, CareerPath } from '../types';

interface CareersSectionProps {
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: {
    itemType: 'career';
    itemId: string;
    title: string;
    subtitle: string;
  }) => void;
  onOpenExam: (examId: string) => void;
}

const STREAM_FILTERS: Array<'All' | CareerPath['stream']> = [
  'All',
  'Science (PCM)',
  'Science (PCB)',
  'Commerce',
  'Humanities',
  'Defence & Vocational',
];

export function CareersSection({
  bookmarks,
  onToggleBookmark,
  onOpenExam,
}: CareersSectionProps) {
  const [streamFilter, setStreamFilter] = useState<'All' | CareerPath['stream']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCareer, setSelectedCareer] = useState<CareerPath | null>(null);
  const [showFinder, setShowFinder] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const savedCareerIds = useMemo(
    () => new Set(bookmarks.filter((b) => b.itemType === 'career').map((b) => b.itemId)),
    [bookmarks],
  );

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAREER_PATHS.filter((career) => {
      if (streamFilter !== 'All' && career.stream !== streamFilter) return false;
      if (!q) return true;
      return (
        career.title.toLowerCase().includes(q) ||
        career.summary.toLowerCase().includes(q) ||
        career.entranceExams.some((e) => e.toLowerCase().includes(q)) ||
        career.skillsRequired.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [streamFilter, searchQuery]);

  const finderResult = useMemo(() => {
    if (Object.keys(answers).length < STREAM_QUIZ_QUESTIONS.length) return null;
    const totals: Record<'Science (PCM)' | 'Science (PCB)' | 'Commerce' | 'Humanities', number> = {
      'Science (PCM)': 0,
      'Science (PCB)': 0,
      Commerce: 0,
      Humanities: 0,
    };
    STREAM_QUIZ_QUESTIONS.forEach((q) => {
      const idx = answers[q.id];
      const choice = q.options[idx];
      if (!choice) return;
      (Object.keys(choice.scores) as Array<keyof typeof totals>).forEach((stream) => {
        totals[stream] += choice.scores[stream] ?? 0;
      });
    });
    const sorted = (Object.keys(totals) as Array<keyof typeof totals>).sort(
      (a, b) => totals[b] - totals[a],
    );
    return {
      recommendedStream: sorted[0],
      secondaryStream: sorted[1],
      matchingCareers: CAREER_PATHS.filter((c) => c.stream === sorted[0]).slice(0, 3),
    };
  }, [answers]);

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">
            Stream &amp; Entrance Guidance
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-gray-900">
            Career Path Explorer
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-2 max-w-2xl">
            Compare subject combinations, national entrance exams, top Indian institutes, and entry progressions across 16 career paths.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFinder((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 w-fit ${
            showFinder
              ? 'bg-gray-900 text-white hover:bg-gray-800'
              : 'bg-blue-700 text-white hover:bg-blue-800'
          }`}
        >
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>{showFinder ? 'Hide Stream Finder' : 'Stream Finder Quiz'}</span>
        </button>
      </div>

      {/* Deterministic Stream Finder */}
      {showFinder && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-gray-900">
                4-Question Stream Finder
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Answer honestly based on the subjects and daily problems you genuinely enjoy.
              </p>
            </div>
            {Object.keys(answers).length > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {STREAM_QUIZ_QUESTIONS.map((q, qIndex) => (
              <div key={q.id} className="space-y-2.5">
                <p className="text-sm font-semibold text-gray-900">
                  {qIndex + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const chosen = answers[q.id] === optIdx;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm border transition-colors cursor-pointer ${
                          chosen
                            ? 'border-blue-700 bg-blue-50 text-blue-900 font-medium'
                            : 'border-gray-200 bg-gray-50/50 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {finderResult && (
            <div className="border-t border-gray-200 pt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-blue-700 mb-1">
                  Recommended Primary Stream
                </p>
                <h3 className="font-display text-2xl font-semibold text-gray-900">
                  {finderResult.recommendedStream}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Strong alternate match: {finderResult.secondaryStream}. Suggested tracks:{' '}
                  {finderResult.matchingCareers.map((c) => c.title).join(', ')}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStreamFilter(finderResult.recommendedStream);
                  setShowFinder(false);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Filter {finderResult.recommendedStream}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Search & Stream Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-gray-100 rounded-lg w-fit">
          {STREAM_FILTERS.map((st) => {
            const active = streamFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStreamFilter(st)}
                className={`px-3 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search career, exam, or skill…"
            aria-label="Search career paths"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-900"
          />
        </div>
      </div>

      {/* Career Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCareers.map((career) => {
          const saved = savedCareerIds.has(career.id);
          return (
            <article
              key={career.id}
              className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col justify-between hover:border-blue-300 transition-colors"
            >
              <div>
                <p className="text-xs text-gray-500 mb-2">
                  {career.stream} · {career.entranceExams[0]}
                </p>
                <h2 className="font-display text-xl font-semibold text-gray-900 mb-2">
                  {career.title}
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                  {career.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-3">
                <p className="text-xs text-gray-500">
                  Typical entry range:{' '}
                  <span className="font-medium text-gray-900">{career.entrySalaryRange}</span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCareer(career)}
                    className="flex-1 py-2 px-3 text-sm font-medium text-gray-900 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    View Roadmap
                  </button>
                  <button
                    type="button"
                    aria-label={saved ? 'Remove saved career' : 'Save career path'}
                    onClick={() =>
                      onToggleBookmark({
                        itemType: 'career',
                        itemId: career.id,
                        title: career.title,
                        subtitle: `${career.stream} · ${career.entranceExams[0]}`,
                      })
                    }
                    className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                      saved
                        ? 'border-blue-700 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {saved ? (
                      <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Bookmark className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Career Roadmap Modal */}
      {selectedCareer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-modal-title"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedCareer(null)}
        >
          <div
            className="bg-white border border-gray-200 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 md:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
              <div>
                <p className="text-xs text-blue-700 font-medium mb-1">
                  {selectedCareer.stream}
                </p>
                <h2
                  id="career-modal-title"
                  className="font-display text-2xl font-semibold text-gray-900"
                >
                  {selectedCareer.title}
                </h2>
                <p className="text-sm text-gray-600 mt-1.5">{selectedCareer.summary}</p>
              </div>
              <button
                type="button"
                aria-label="Close roadmap"
                onClick={() => setSelectedCareer(null)}
                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-sm">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Step 1. Class 9–10 Foundation
                </h3>
                <p className="text-gray-600 leading-relaxed">{selectedCareer.foundationSteps}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Step 2. Class 11–12 Subject Combination
                </h3>
                <p className="text-gray-600 leading-relaxed">{selectedCareer.class11To12Combo}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 text-xs mb-2">
                    Key Entrance Exams
                  </h3>
                  <ul className="space-y-1 text-xs text-gray-700">
                    {selectedCareer.entranceExams.map((exam) => (
                      <li key={exam}>· {exam}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 text-xs mb-2">
                    Top Institutes &amp; Degrees
                  </h3>
                  <p className="text-xs text-gray-700 mb-1.5">
                    {selectedCareer.topDegrees.join(' / ')}
                  </p>
                  <p className="text-xs text-gray-500">
                    {selectedCareer.topInstitutes.join(' · ')}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Career Progression Path
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-700">
                  {selectedCareer.careerProgression.map((step, idx) => (
                    <span key={step} className="inline-flex items-center gap-2">
                      <span className="font-medium text-gray-900">{step}</span>
                      {idx < selectedCareer.careerProgression.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                      )}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Core skills: {selectedCareer.skillsRequired.join(' · ')}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  onToggleBookmark({
                    itemType: 'career',
                    itemId: selectedCareer.id,
                    title: selectedCareer.title,
                    subtitle: `${selectedCareer.stream} · ${selectedCareer.entranceExams[0]}`,
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                {savedCareerIds.has(selectedCareer.id) ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-blue-700" aria-hidden="true" />
                    <span>Saved to My Desk</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                    <span>Save Roadmap</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const id = selectedCareer.relatedExamId;
                  setSelectedCareer(null);
                  onOpenExam(id);
                }}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                <span>Practise Related Mock Test</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
