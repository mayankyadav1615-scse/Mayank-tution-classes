import { useEffect, useState } from 'react';
import { LogOut, Trash2, CheckCircle2 } from 'lucide-react';
import { CLASS_LEVELS, USER_STREAMS, formatDuration, formatShortDate, sanitizeText } from '../lib/validation';
import type {
  BookLoan,
  BookmarkItem,
  ClassLevel,
  MockAttemptRecord,
  UserProfile,
  UserStream,
} from '../types';

interface StudentDeskSectionProps {
  profile: UserProfile | null;
  userEmail: string | null;
  isAdmin: boolean;
  myLoans: BookLoan[];
  bookmarks: BookmarkItem[];
  attempts: MockAttemptRecord[];
  onSaveProfile: (data: {
    displayName: string;
    studentClass: ClassLevel;
    stream: UserStream;
    targetExam: string;
  }) => Promise<void>;
  onDeleteBookmark: (id: string) => Promise<void>;
  onUpdateBookmarkNote: (bookmark: BookmarkItem, notes: string) => Promise<void>;
  onSignOut: () => void;
}

export function StudentDeskSection({
  profile,
  userEmail,
  isAdmin,
  myLoans,
  bookmarks,
  attempts,
  onSaveProfile,
  onDeleteBookmark,
  onUpdateBookmarkNote,
  onSignOut,
}: StudentDeskSectionProps) {
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [studentClass, setStudentClass] = useState<ClassLevel>(profile?.studentClass ?? 'Class 10');
  const [stream, setStream] = useState<UserStream>(profile?.stream ?? 'Secondary (9-10)');
  const [targetExam, setTargetExam] = useState(profile?.targetExam ?? 'CBSE Boards');

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setStudentClass(profile.studentClass);
    setStream(profile.stream);
    setTargetExam(profile.targetExam);
  }, [profile]);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const activeLoans = myLoans.filter((l) => l.status === 'issued');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        displayName: sanitizeText(displayName || profile?.displayName || 'Student', 100),
        studentClass,
        stream,
        targetExam: sanitizeText(targetExam, 80),
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">
            {isAdmin ? 'Librarian & Mentor Account' : 'Student Account'} · {userEmail}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-gray-900">
            My Study Desk
          </h1>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer w-fit shrink-0"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-gray-900">
            Academic Profile
          </h2>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
            <input
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Class</label>
            <select
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value as ClassLevel)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
            >
              {CLASS_LEVELS.map((cls) => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Stream</label>
            <select
              value={stream}
              onChange={(e) => setStream(e.target.value as UserStream)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
            >
              {USER_STREAMS.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Target Exam</label>
            <input
              value={targetExam}
              onChange={(e) => setTargetExam(e.target.value)}
              placeholder="e.g. JEE Main, NEET, CUET, CA"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving…' : 'Save Preferences'}
          </button>

          {savedNotice && (
            <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Profile updated.
            </p>
          )}
        </form>

        {/* Right Summary Panels */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-3 gap-5 border-b border-gray-200 pb-6">
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-gray-900">
                {activeLoans.length}
              </p>
              <p className="text-xs text-gray-600">Issued books</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-gray-900">
                {bookmarks.length}
              </p>
              <p className="text-xs text-gray-600">Saved items</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-gray-900">
                {attempts.length}
              </p>
              <p className="text-xs text-gray-600">Mock tests completed</p>
            </div>
          </div>

          {/* Saved Bookmarks & Notes */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-display text-lg font-semibold text-gray-900">
                Saved Chapters, Books &amp; Career Plans
              </h2>
            </div>

            {bookmarks.length === 0 ? (
              <p className="p-6 text-sm text-gray-600">
                Bookmark any chapter, library book, or career path to track it here with personal study notes.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {bookmarks.map((bm) => (
                  <div key={bm.id} className="p-5 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-gray-500 capitalize">
                          {bm.itemType} · {bm.subtitle}
                        </p>
                        <p className="font-medium text-gray-900 text-sm mt-0.5">
                          {bm.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${bm.title}`}
                        onClick={() => void onDeleteBookmark(bm.id)}
                        className="p-1.5 text-gray-400 hover:text-red-700 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    {editingNoteId === bm.id ? (
                      <div className="flex gap-2 pt-1">
                        <input
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Add a short study note…"
                          maxLength={600}
                          className="flex-1 px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await onUpdateBookmarkNote(bm, sanitizeText(noteDraft, 600));
                            setEditingNoteId(null);
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-lg cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="px-2 py-1.5 text-xs text-gray-600 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs text-gray-600">
                          {bm.notes || 'No study note added yet.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(bm.id);
                            setNoteDraft(bm.notes);
                          }}
                          className="text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer shrink-0"
                        >
                          {bm.notes ? 'Edit note' : 'Add note'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Mock Attempts */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-display text-lg font-semibold text-gray-900">
                Recent Mock Scores
              </h2>
            </div>
            {attempts.length === 0 ? (
              <p className="p-6 text-sm text-gray-600">
                Complete a competitive exam mock test to record your score here.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {attempts.slice(0, 5).map((a) => (
                  <div
                    key={a.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{a.examName}</p>
                      <p className="text-xs text-gray-500">
                        {formatShortDate(a.createdAt)} · {formatDuration(a.timeTakenSeconds)}
                      </p>
                    </div>
                    <div className="text-right font-mono-tabular">
                      <p className="font-semibold text-gray-900">
                        {a.score}/{a.maxScore}
                      </p>
                      <p className="text-xs text-emerald-700">{a.accuracyPercent}% accuracy</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
