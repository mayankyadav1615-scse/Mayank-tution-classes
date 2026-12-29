import { useState } from 'react';
import { Calendar, Lock, Video, PlayCircle, Clock } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { formatShortDate } from '../lib/validation';
import type { OnlineClassItem, ProtectedClassLink, StudentProfile } from '../types';

interface OnlineClassesSectionProps {
  classes: OnlineClassItem[];
  isSignedIn: boolean;
  isAdmin: boolean;
  studentProfile: StudentProfile | null;
  onRequestLogin: () => void;
  onGoToAdmissions: () => void;
}

export function OnlineClassesSection({
  classes,
  isSignedIn,
  isAdmin,
  studentProfile,
  onRequestLogin,
  onGoToAdmissions,
}: OnlineClassesSectionProps) {
  const [unlockedLinks, setUnlockedLinks] = useState<Record<string, ProtectedClassLink>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canAccessLinks =
    isAdmin ||
    (studentProfile?.enrollmentStatus === 'active' &&
      studentProfile?.accountStatus === 'active');

  const handleLoadLink = async (classId: string) => {
    setErrorMsg(null);
    if (!isSignedIn) {
      onRequestLogin();
      return;
    }
    setLoadingId(classId);
    try {
      const snap = await getDoc(doc(db, 'class_links', classId));
      if (snap.exists()) {
        const d = snap.data();
        setUnlockedLinks((prev) => ({
          ...prev,
          [classId]: {
            classId,
            meetUrl: String(d.meetUrl ?? ''),
            recordingUrl: String(d.recordingUrl ?? ''),
          },
        }));
      } else {
        setErrorMsg('No meeting link has been attached to this class yet.');
      }
    } catch {
      setErrorMsg(
        'Meeting links are restricted to approved active students. Submit an admission form or wait for admin approval.',
      );
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <section
      aria-labelledby="classes-heading"
      className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-12 space-y-8"
    >
      <header className="border-b border-gray-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-blue-700 mb-2">
            Live Learning &amp; Recordings
          </p>
          <h1
            id="classes-heading"
            className="font-display text-3xl md:text-4xl font-semibold text-gray-900"
          >
            Online Classes
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-2 max-w-2xl">
            View upcoming class schedules, announcements, and recordings. Private Google Meet links are protected and unlocked only for enrolled active students.
          </p>
        </div>

        {!canAccessLinks && (
          <button
            type="button"
            onClick={isSignedIn ? onGoToAdmissions : onRequestLogin}
            className="px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer w-fit shrink-0"
          >
            {isSignedIn ? 'Apply for Enrollment' : 'Student Sign In'}
          </button>
        )}
      </header>

      {errorMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">
          {errorMsg}
        </div>
      )}

      {classes.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center space-y-2">
          <Calendar className="w-8 h-8 text-gray-400 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-gray-900">
            No classes scheduled yet
          </h2>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            Upcoming live Google Meet sessions and recordings published by the admin will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {classes.map((cls) => {
            const link = unlockedLinks[cls.id];
            return (
              <article
                key={cls.id}
                className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">
                    {cls.classLevel} · {cls.subject} · {cls.teacherName}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-gray-900 mb-2">
                    {cls.title}
                  </h2>
                  <p className="text-xs text-gray-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                      {formatShortDate(cls.scheduledAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular">
                      <Clock className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                      {cls.durationMinutes} min
                    </span>
                  </p>
                  {cls.announcement && (
                    <p className="text-xs text-gray-700 bg-gray-50 border border-gray-100 rounded-lg p-3 mt-3">
                      {cls.announcement}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                  {link ? (
                    <>
                      {link.meetUrl.startsWith('https://') && (
                        <a
                          href={link.meetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                        >
                          <Video className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Join Live Class</span>
                        </a>
                      )}
                      {link.recordingUrl.startsWith('https://') && (
                        <a
                          href={link.recordingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-gray-800 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                          <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Watch Recording</span>
                        </a>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={loadingId === cls.id}
                      onClick={() => void handleLoadLink(cls.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 disabled:opacity-60 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {loadingId === cls.id
                          ? 'Checking access…'
                          : canAccessLinks
                            ? 'Reveal Meet Link'
                            : 'Enrolled Students Only'}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
