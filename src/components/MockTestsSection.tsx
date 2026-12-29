import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Flag,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Pause,
  Play,
  ArrowRight,
} from 'lucide-react';
import { MOCK_EXAMS } from '../data/mockTests';
import { formatDuration, formatShortDate } from '../lib/validation';
import type { MockAttemptRecord, MockExamDefinition } from '../types';

interface MockTestsSectionProps {
  attempts: MockAttemptRecord[];
  isSignedIn: boolean;
  initialExamId: string | null;
  onClearInitialExam: () => void;
  onSaveAttempt: (attempt: Omit<MockAttemptRecord, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  onRequestSignIn: () => void;
}

interface CompletedSummary {
  exam: MockExamDefinition;
  answers: Record<string, number>;
  attempted: number;
  correct: number;
  incorrect: number;
  score: number;
  maxScore: number;
  accuracyPercent: number;
  timeTakenSeconds: number;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function MockTestsSection({
  attempts,
  isSignedIn,
  initialExamId,
  onClearInitialExam,
  onSaveAttempt,
  onRequestSignIn,
}: MockTestsSectionProps) {
  const [view, setView] = useState<'catalog' | 'history'>('catalog');
  const [activeExam, setActiveExam] = useState<MockExamDefinition | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [completed, setCompleted] = useState<CompletedSummary | null>(null);
  const [savingResult, setSavingResult] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const startExam = useCallback((exam: MockExamDefinition) => {
    setActiveExam(exam);
    setCompleted(null);
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setVisited({ [exam.questions[0].id]: true });
    setSecondsLeft(exam.durationMinutes * 60);
    setPaused(false);
    setShowSubmitConfirm(false);
    setSaveNote(null);
  }, []);

  useEffect(() => {
    if (!initialExamId) return;
    const match = MOCK_EXAMS.find((e) => e.id === initialExamId);
    if (match) {
      startExam(match);
    }
    onClearInitialExam();
  }, [initialExamId, onClearInitialExam, startExam]);

  const finishExam = useCallback(async () => {
    if (!activeExam) return;
    const total = activeExam.questions.length;
    let correct = 0;
    let incorrect = 0;
    activeExam.questions.forEach((q) => {
      if (answers[q.id] === undefined) return;
      if (answers[q.id] === q.correctIndex) correct += 1;
      else incorrect += 1;
    });
    const attempted = correct + incorrect;
    const rawScore = correct * activeExam.positiveMarks - incorrect * activeExam.negativeMarks;
    const score = Number(rawScore.toFixed(2));
    const maxScore = Number((total * activeExam.positiveMarks).toFixed(2));
    const accuracyPercent = attempted > 0 ? Number(((correct / attempted) * 100).toFixed(1)) : 0;
    const timeTakenSeconds = Math.max(1, activeExam.durationMinutes * 60 - secondsLeft);

    const summary: CompletedSummary = {
      exam: activeExam,
      answers: { ...answers },
      attempted,
      correct,
      incorrect,
      score,
      maxScore,
      accuracyPercent,
      timeTakenSeconds,
    };

    setCompleted(summary);
    setShowSubmitConfirm(false);
    setPaused(true);

    if (isSignedIn) {
      setSavingResult(true);
      try {
        await onSaveAttempt({
          examId: activeExam.id,
          examName: activeExam.shortName,
          totalQuestions: total,
          attempted,
          correct,
          incorrect,
          score,
          maxScore,
          accuracyPercent,
          timeTakenSeconds,
        });
        setSaveNote('Result saved to your attempt history.');
      } catch {
        setSaveNote('Result calculated locally (could not sync to database).');
      } finally {
        setSavingResult(false);
      }
    } else {
      setSaveNote('Sign in with Google to save future test scores to your profile.');
    }
  }, [activeExam, answers, isSignedIn, onSaveAttempt, secondsLeft]);

  // Countdown timer
  useEffect(() => {
    if (!activeExam || completed || paused) return;
    if (secondsLeft <= 0) {
      void finishExam();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeExam, completed, paused, secondsLeft, finishExam]);

  const jumpToQuestion = (idx: number) => {
    if (!activeExam) return;
    setCurrentIndex(idx);
    const q = activeExam.questions[idx];
    setVisited((prev) => ({ ...prev, [q.id]: true }));
  };

  const subjectBreakdown = useMemo(() => {
    if (!completed) return [];
    const map = new Map<string, { total: number; correct: number; incorrect: number }>();
    completed.exam.questions.forEach((q) => {
      const entry = map.get(q.subject) ?? { total: 0, correct: 0, incorrect: 0 };
      entry.total += 1;
      const ans = completed.answers[q.id];
      if (ans !== undefined) {
        if (ans === q.correctIndex) entry.correct += 1;
        else entry.incorrect += 1;
      }
      map.set(q.subject, entry);
    });
    return Array.from(map.entries()).map(([subject, stats]) => ({
      subject,
      ...stats,
      pct: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    }));
  }, [completed]);

  // ---- ACTIVE EXAM ENGINE ----
  if (activeExam && !completed) {
    const q = activeExam.questions[currentIndex];
    const selectedOpt = answers[q.id];
    const isFlagged = !!flagged[q.id];
    const answeredCount = Object.keys(answers).length;
    const unansweredCount = activeExam.questions.length - answeredCount;
    const flaggedCount = Object.values(flagged).filter(Boolean).length;

    return (
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-8 space-y-6">
        {/* Exam Top Strip */}
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-500">
              {activeExam.shortName} · +{activeExam.positiveMarks} / -{activeExam.negativeMarks} marking
            </p>
            <h1 className="font-display text-lg md:text-xl font-semibold text-gray-900">
              {activeExam.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono-tabular text-sm font-semibold ${
                secondsLeft < 120
                  ? 'border-red-300 bg-red-50 text-red-700'
                  : 'border-gray-200 bg-gray-50 text-gray-900'
              }`}
            >
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>{formatDuration(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
            >
              {paused ? <Play className="w-4 h-4" aria-hidden="true" /> : <Pause className="w-4 h-4" aria-hidden="true" />}
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSubmitConfirm(true)}
              className="px-4 py-1.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer whitespace-nowrap"
            >
              Submit Test
            </button>
          </div>
        </div>

        {paused ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-gray-900">
              Test Paused
            </h2>
            <p className="text-sm text-gray-600">
              The timer is paused. Resume whenever you are ready to continue.
            </p>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
            >
              Resume Test
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Question Stage */}
            <div className="lg:col-span-8 bg-white border border-gray-200 rounded-xl p-6 md:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100 text-xs text-gray-500">
                <span className="font-medium text-gray-900">
                  Question {currentIndex + 1} of {activeExam.questions.length}
                </span>
                <span>
                  {q.subject} · {q.difficulty}
                </span>
              </div>

              <h2 className="font-sans text-base md:text-lg font-medium text-gray-900 leading-relaxed">
                {q.question}
              </h2>

              <div className="space-y-3">
                {q.options.map((opt, idx) => {
                  const chosen = selectedOpt === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                      className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                        chosen
                          ? 'border-blue-700 bg-blue-50 text-blue-950'
                          : 'border-gray-200 bg-white text-gray-800 hover:bg-gray-50'
                      }`}
                    >
                      <span
                        className={`font-mono-tabular text-xs font-semibold w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          chosen
                            ? 'bg-blue-700 text-white'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {OPTION_LABELS[idx]}
                      </span>
                      <span className="text-sm leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      isFlagged
                        ? 'border-amber-500 bg-amber-50 text-amber-800'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isFlagged ? 'Flagged for Review' : 'Mark for Review'}</span>
                  </button>
                  {selectedOpt !== undefined && (
                    <button
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => {
                          const copy = { ...prev };
                          delete copy[q.id];
                          return copy;
                        })
                      }
                      className="px-3 py-2 text-xs font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
                    >
                      Clear Response
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => jumpToQuestion(currentIndex - 1)}
                    className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  {currentIndex < activeExam.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => jumpToQuestion(currentIndex + 1)}
                      className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 cursor-pointer"
                    >
                      <span>Save &amp; Next</span>
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowSubmitConfirm(true)}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
                    >
                      Finish &amp; Submit
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Question Palette */}
            <aside className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-6 space-y-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-gray-900">
                  Question Palette
                </h3>
                <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                  {answeredCount} answered · {flaggedCount} flagged · {unansweredCount} remaining
                </p>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {activeExam.questions.map((item, idx) => {
                  const hasAnswer = answers[item.id] !== undefined;
                  const isFl = !!flagged[item.id];
                  const isVis = !!visited[item.id];
                  const isCurr = idx === currentIndex;
                  let style = 'bg-gray-50 text-gray-600 border-gray-200';
                  if (hasAnswer) style = 'bg-emerald-600 text-white border-emerald-600';
                  else if (isFl) style = 'bg-amber-100 text-amber-900 border-amber-400';
                  else if (isVis) style = 'bg-white text-gray-900 border-gray-400';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Question ${idx + 1}${hasAnswer ? ', answered' : isFl ? ', flagged' : ''}`}
                      onClick={() => jumpToQuestion(idx)}
                      className={`h-10 rounded-lg border font-mono-tabular text-sm font-medium transition-colors cursor-pointer ${style} ${
                        isCurr ? 'ring-2 ring-blue-700 ring-offset-1' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-emerald-600 inline-block" aria-hidden="true" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400 inline-block" aria-hidden="true" />
                  <span>Review Flag</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-white border border-gray-400 inline-block" aria-hidden="true" />
                  <span>Visited</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-gray-100 border border-gray-200 inline-block" aria-hidden="true" />
                  <span>Not Visited</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveExam(null)}
                className="w-full py-2 text-xs font-medium text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                Exit Test Without Saving
              </button>
            </aside>
          </div>
        )}

        {/* Submit Confirmation Modal */}
        {showSubmitConfirm && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          >
            <div className="bg-white border border-gray-200 rounded-xl max-w-md w-full p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-gray-900">
                Submit {activeExam.shortName}?
              </h2>
              <p className="text-sm text-gray-600 tabular-nums">
                You answered <span className="font-semibold text-gray-900">{answeredCount}</span> of{' '}
                {activeExam.questions.length} questions ({unansweredCount} unanswered, {flaggedCount} flagged).
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
                >
                  Continue Test
                </button>
                <button
                  type="button"
                  onClick={() => void finishExam()}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
                >
                  Submit &amp; View Solutions
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  // ---- COMPLETED RESULT & SOLUTION REVIEW ----
  if (completed) {
    return (
      <section className="max-w-[1000px] mx-auto px-5 md:px-8 py-10 space-y-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 pb-6">
            <div>
              <p className="text-xs font-medium text-blue-700 mb-1">
                Test Scorecard · {completed.exam.shortName}
              </p>
              <h1 className="font-display text-3xl font-semibold text-gray-900">
                {completed.exam.name}
              </h1>
              {saveNote && (
                <p className="text-xs text-gray-500 mt-2">
                  {savingResult ? 'Saving result…' : saveNote}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startExam(completed.exam)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Retake</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveExam(null);
                  setCompleted(null);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                All Mock Tests
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="font-mono-tabular text-3xl font-semibold text-gray-900">
                {completed.score}/{completed.maxScore}
              </p>
              <p className="text-xs text-gray-500 mt-1">Net Score</p>
            </div>
            <div>
              <p className="font-mono-tabular text-3xl font-semibold text-emerald-700">
                {completed.accuracyPercent}%
              </p>
              <p className="text-xs text-gray-500 mt-1">Accuracy</p>
            </div>
            <div>
              <p className="font-mono-tabular text-3xl font-semibold text-gray-900">
                {completed.correct} / {completed.incorrect}
              </p>
              <p className="text-xs text-gray-500 mt-1">Correct / Incorrect</p>
            </div>
            <div>
              <p className="font-mono-tabular text-3xl font-semibold text-gray-900">
                {formatDuration(completed.timeTakenSeconds)}
              </p>
              <p className="text-xs text-gray-500 mt-1">Time Taken</p>
            </div>
          </div>

          {/* Subject-wise Breakdown Bars */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Subject Breakdown
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {subjectBreakdown.map((row) => (
                <div key={row.subject} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-800">{row.subject}</span>
                    <span className="font-mono-tabular text-gray-500">
                      {row.correct}/{row.total} ({row.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full transition-all"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Question-by-question Solutions */}
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-gray-900">
            Worked Solutions
          </h2>
          {completed.exam.questions.map((q, idx) => {
            const userAns = completed.answers[q.id];
            const isCorrect = userAns === q.correctIndex;
            const skipped = userAns === undefined;
            return (
              <article
                key={q.id}
                className="bg-white border border-gray-200 rounded-xl p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-gray-600">
                    Q{idx + 1} · {q.subject} · {q.difficulty}
                  </span>
                  {skipped ? (
                    <span className="text-gray-500 font-medium">Unanswered</span>
                  ) : isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Correct (+{completed.exam.positiveMarks})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-red-700 font-medium">
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Incorrect (-{completed.exam.negativeMarks})
                    </span>
                  )}
                </div>

                <p className="text-sm md:text-base font-medium text-gray-900">{q.question}</p>

                <div className="text-sm space-y-1">
                  {!skipped && !isCorrect && (
                    <p className="text-red-700">
                      Your answer: {OPTION_LABELS[userAns]}. {q.options[userAns]}
                    </p>
                  )}
                  <p className="text-emerald-800 font-medium">
                    Correct answer: {OPTION_LABELS[q.correctIndex]}. {q.options[q.correctIndex]}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-3.5 text-xs text-gray-700 leading-relaxed">
                  <span className="font-semibold text-gray-900">Explanation: </span>
                  {q.explanation}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  // ---- EXAM CATALOG & HISTORY ----
  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">
            Mayank Tuition Classes · Test Series
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-gray-900">
            Interactive Mock Tests
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-2 max-w-2xl">
            Timed CBT practice exams with real entrance marking schemes, review palettes, and step-by-step explanations.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg w-fit shrink-0">
          <button
            type="button"
            onClick={() => setView('catalog')}
            className={`px-3.5 py-2 text-sm font-medium rounded-md cursor-pointer whitespace-nowrap ${
              view === 'catalog' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
            }`}
          >
            Available Tests ({MOCK_EXAMS.length})
          </button>
          <button
            type="button"
            onClick={() => setView('history')}
            className={`px-3.5 py-2 text-sm font-medium rounded-md cursor-pointer whitespace-nowrap ${
              view === 'history' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
            }`}
          >
            Attempt History ({attempts.length})
          </button>
        </div>
      </div>

      {view === 'catalog' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MOCK_EXAMS.map((exam) => (
            <article
              key={exam.id}
              className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col justify-between hover:border-blue-300 transition-colors"
            >
              <div>
                <p className="text-xs text-gray-500 mb-2">
                  {exam.streamLabel} · +{exam.positiveMarks} / -{exam.negativeMarks}
                </p>
                <h2 className="font-display text-xl font-semibold text-gray-900 mb-2">
                  {exam.name}
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                  {exam.description}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-3">
                <p className="text-xs text-gray-500 font-mono-tabular">
                  {exam.questions.length} questions · {exam.durationMinutes} min · {exam.subjects.join(', ')}
                </p>
                <button
                  type="button"
                  onClick={() => startExam(exam)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  <span>Start Mock Test</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : !isSignedIn ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-semibold text-gray-900">
            Sign in to track your test progress
          </h2>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            Your mock exam scores, accuracy percentages, and completion times are saved to your account.
          </p>
          <button
            type="button"
            onClick={onRequestSignIn}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      ) : attempts.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center space-y-3">
          <h2 className="font-display text-xl font-semibold text-gray-900">
            No attempts recorded yet
          </h2>
          <p className="text-sm text-gray-600">
            Complete any mock test to see your score history here.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-medium text-gray-600">
                <th className="px-5 py-3.5">Exam</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5 text-right">Score</th>
                <th className="px-4 py-3.5 text-right">Accuracy</th>
                <th className="px-4 py-3.5 text-right">Correct / Wrong</th>
                <th className="px-5 py-3.5 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {attempts.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-4 font-medium text-gray-900">{a.examName}</td>
                  <td className="px-4 py-4 text-gray-600 tabular-nums">
                    {formatShortDate(a.createdAt)}
                  </td>
                  <td className="px-4 py-4 text-right font-mono-tabular text-gray-900">
                    {a.score}/{a.maxScore}
                  </td>
                  <td className="px-4 py-4 text-right font-mono-tabular text-emerald-700 font-medium">
                    {a.accuracyPercent}%
                  </td>
                  <td className="px-4 py-4 text-right font-mono-tabular text-gray-600">
                    {a.correct} / {a.incorrect}
                  </td>
                  <td className="px-5 py-4 text-right font-mono-tabular text-gray-600">
                    {formatDuration(a.timeTakenSeconds)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
