import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, ArrowRight, BookOpen } from 'lucide-react';
import { CBSE_CURRICULUM } from '../data/cbseCurriculum';
import { CLASS_LEVELS } from '../lib/validation';
import type { BookmarkItem, ClassLevel, UserStream } from '../types';

interface CurriculumSectionProps {
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: {
    itemType: 'chapter';
    itemId: string;
    title: string;
    subtitle: string;
  }) => void;
  onFindBooksForClass: (classLevel: ClassLevel) => void;
  onOpenExamForStream: (stream: UserStream) => void;
}

const SENIOR_STREAMS: UserStream[] = [
  'Science (PCM)',
  'Science (PCB)',
  'Commerce',
  'Humanities',
];

export function CurriculumSection({
  bookmarks,
  onToggleBookmark,
  onFindBooksForClass,
  onOpenExamForStream,
}: CurriculumSectionProps) {
  const [selectedClass, setSelectedClass] = useState<ClassLevel>('Class 10');
  const [selectedStream, setSelectedStream] = useState<UserStream>('Science (PCM)');

  const isSenior = selectedClass === 'Class 11' || selectedClass === 'Class 12';

  const subjects = useMemo(() => {
    return CBSE_CURRICULUM.filter((subject) => {
      if (subject.classLevel !== selectedClass) return false;
      if (!isSenior) return true;
      if (selectedStream === 'Science (PCB)' && subject.stream === 'Science (PCM)' && subject.name === 'Physics') {
        return true;
      }
      if (selectedStream === 'Science (PCM)' && subject.stream === 'Science (PCB)' && subject.name === 'Chemistry') {
        return true;
      }
      return subject.stream === selectedStream;
    });
  }, [selectedClass, isSenior, selectedStream]);

  const bookmarkedChapterIds = useMemo(() => {
    return new Set(
      bookmarks.filter((b) => b.itemType === 'chapter').map((b) => b.itemId),
    );
  }, [bookmarks]);

  const currentExamStream: UserStream = isSenior
    ? selectedStream
    : selectedClass === 'Class 9' || selectedClass === 'Class 10'
      ? 'Secondary (9-10)'
      : 'Foundation (6-8)';

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">
            CBSE NCERT Syllabus Guide
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-gray-900">
            Class 6 to 12 Curriculum
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-2 max-w-2xl">
            Browse chapter outlines, key topics, and essential revision formulas for every class and senior stream. Bookmark chapters directly to your desk.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onFindBooksForClass(selectedClass)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>{selectedClass} Books</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenExamForStream(currentExamStream)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Practice Quiz</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Class Selector */}
      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Select CBSE class"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-gray-100 rounded-xl w-fit max-w-full"
        >
          {CLASS_LEVELS.map((cls) => {
            const active = selectedClass === cls;
            return (
              <button
                key={cls}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedClass(cls)}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {cls}
              </button>
            );
          })}
        </div>

        {/* Stream Selector for Class 11 & 12 */}
        {isSenior && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-500 mr-1">Stream:</span>
            {SENIOR_STREAMS.map((stream) => {
              const active = selectedStream === stream;
              return (
                <button
                  key={stream}
                  type="button"
                  onClick={() => setSelectedStream(stream)}
                  className={`px-3.5 py-1.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {stream}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Subject Modules */}
      <div className="space-y-8">
        {subjects.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <p className="text-sm text-gray-600">
              Select another stream or class to inspect chapter guides.
            </p>
          </div>
        ) : (
          subjects.map((subject) => (
            <article
              key={subject.id}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              <div className="p-6 md:p-7 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    {subject.classLevel} · {subject.stream} · {subject.textbook}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-gray-900">
                    {subject.name}
                  </h2>
                  <p className="text-sm text-gray-600 mt-1.5 max-w-2xl">
                    {subject.overview}
                  </p>
                </div>
                <span className="font-mono-tabular text-xs text-gray-500 shrink-0">
                  {subject.chapters.length} core units
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {subject.chapters.map((chapter) => {
                  const saved = bookmarkedChapterIds.has(chapter.id);
                  return (
                    <div
                      key={chapter.id}
                      className="p-6 md:px-7 md:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-gray-50/70 transition-colors"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-mono-tabular text-xs font-medium text-gray-500">
                            {String(chapter.number).padStart(2, '0')}.
                          </span>
                          <h3 className="font-sans text-base font-semibold text-gray-900">
                            {chapter.title}
                          </h3>
                          <span className="text-xs text-gray-500">· {chapter.unit}</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {chapter.keyTopics.join(' · ')}
                        </p>
                        <div className="pt-1">
                          <span className="inline-block font-mono-tabular text-xs text-blue-900 bg-blue-50 px-2.5 py-1 rounded-md">
                            {chapter.formulaOrFact}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleBookmark({
                              itemType: 'chapter',
                              itemId: chapter.id,
                              title: chapter.title,
                              subtitle: `${subject.classLevel} · ${subject.name}`,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            saved
                              ? 'border-blue-700 bg-blue-50 text-blue-800'
                              : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {saved ? (
                            <>
                              <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Bookmark</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
