import { useEffect, useState } from 'react';
import { Bell, CreditCard, LogOut, ShieldCheck, Trash2, CheckCircle2 } from 'lucide-react';
import {
  CLASS_LEVELS,
  USER_STREAMS,
  formatDuration,
  formatShortDate,
  sanitizePhone,
  sanitizeText,
} from '../lib/validation';
import { reloadCurrentUser, sendAdminVerificationEmail } from '../lib/firebase';
import { PWAInstallButton } from './PWAInstallButton';
import type {
  AppNotification,
  BookLoan,
  BookmarkItem,
  ClassLevel,
  FeeInvoice,
  MockAttemptRecord,
  NavSection,
  StudentProfile,
  UserProfile,
  UserStream,
} from '../types';

interface StudentDeskSectionProps {
  profile: UserProfile | null;
  studentProfile: StudentProfile | null;
  userEmail: string | null;
  isEmailVerified: boolean;
  isAdmin: boolean;
  myLoans: BookLoan[];
  bookmarks: BookmarkItem[];
  attempts: MockAttemptRecord[];
  invoices: FeeInvoice[];
  notifications: AppNotification[];
  onNavigate: (section: NavSection) => void;
  onSaveProfile: (data: {
    displayName: string;
    studentClass: ClassLevel;
    stream: UserStream;
    targetExam: string;
    mobileNumber: string;
    parentName: string;
  }) => Promise<void>;
  onDeleteBookmark: (id: string) => Promise<void>;
  onUpdateBookmarkNote: (bookmark: BookmarkItem, notes: string) => Promise<void>;
  onRefreshUser: () => void;
  onSignOut: () => void;
}

export function StudentDeskSection({
  profile,
  studentProfile,
  userEmail,
  isEmailVerified,
  isAdmin,
  myLoans,
  bookmarks,
  attempts,
  invoices,
  notifications,
  onNavigate,
  onSaveProfile,
  onDeleteBookmark,
  onUpdateBookmarkNote,
  onRefreshUser,
  onSignOut,
}: StudentDeskSectionProps) {
  const [displayName, setDisplayName] = useState(studentProfile?.fullName ?? profile?.displayName ?? '');
  const [studentClass, setStudentClass] = useState<ClassLevel>(studentProfile?.studentClass ?? profile?.studentClass ?? 'Class 10');
  const [stream, setStream] = useState<UserStream>(studentProfile?.stream ?? profile?.stream ?? 'Secondary (9-10)');
  const [targetExam, setTargetExam] = useState(studentProfile?.targetExam ?? profile?.targetExam ?? 'CBSE Boards');
  const [mobileNumber, setMobileNumber] = useState(studentProfile?.mobileNumber ?? '');
  const [parentName, setParentName] = useState(studentProfile?.parentName ?? '');
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [payNotice, setPayNotice] = useState<string | null>(null);
  const [pushStatus, setPushStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  );

  const handlePayInvoice = async (inv: FeeInvoice) => {
    setPayNotice(null);
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountInr: inv.amount, invoiceId: inv.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPayNotice(data.error || 'Online payments are not configured yet.');
        return;
      }
      setPayNotice(
        `Razorpay ${data.mode} order created (${data.orderId}). Complete checkout once Razorpay Checkout script is enabled for your verified merchant account.`,
      );
    } catch {
      setPayNotice('Could not reach payment server. Please try again later.');
    }
  };

  const handleEnableNotifications = async () => {
    if (!('Notification' in window)) {
      setPushStatus('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setPushStatus(perm);
  };

  useEffect(() => {
    if (studentProfile) {
      setDisplayName(studentProfile.fullName);
      setStudentClass(studentProfile.studentClass);
      setStream(studentProfile.stream);
      setTargetExam(studentProfile.targetExam);
      setMobileNumber(studentProfile.mobileNumber);
      setParentName(studentProfile.parentName);
    } else if (profile) {
      setDisplayName(profile.displayName);
      setStudentClass(profile.studentClass);
      setStream(profile.stream);
      setTargetExam(profile.targetExam);
    }
  }, [profile, studentProfile]);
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
        displayName: sanitizeText(displayName || studentProfile?.fullName || profile?.displayName || 'Student', 100),
        studentClass,
        stream,
        targetExam: sanitizeText(targetExam, 80),
        mobileNumber: sanitizePhone(mobileNumber),
        parentName: sanitizeText(parentName, 100),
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
            {isAdmin ? 'Admin & Mentor Account' : 'Student Account'} · {userEmail}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-gray-900">
            My Study Desk
          </h1>
          {studentProfile && (
            <p className="text-xs text-gray-600 mt-1.5 font-mono-tabular">
              Student ID: <span className="font-semibold text-gray-900">{studentProfile.studentId}</span>
              {' · '}Enrollment: <span className="capitalize">{studentProfile.enrollmentStatus}</span>
              {' · '}Admission Date: {studentProfile.admissionDate}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <PWAInstallButton />
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Admin Dashboard</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer w-fit shrink-0"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {!isEmailVerified && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-900">
          <div>
            <p className="font-semibold">Email not verified yet</p>
            <p className="text-xs text-amber-800 mt-0.5">
              Please verify your email address to unlock book checkouts, saved bookmarks, and mock test history.
              {verifyMsg ? ` — ${verifyMsg}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                void reloadCurrentUser().then((u) => {
                  onRefreshUser();
                  setVerifyMsg(u?.emailVerified ? 'Verified!' : 'Still pending — check your inbox.');
                });
              }}
              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
            >
              I Verified
            </button>
            <button
              type="button"
              onClick={() => {
                void sendAdminVerificationEmail().then(() => setVerifyMsg('Verification email resent.'));
              }}
              className="px-3 py-1.5 text-xs font-medium text-amber-900 bg-white border border-amber-300 rounded-lg hover:bg-amber-100 cursor-pointer"
            >
              Resend Link
            </button>
          </div>
        </div>
      )}

      {studentProfile?.accountStatus === 'suspended' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-900">
          This student account is currently suspended. Please contact Mayank Tuition Classes support (7906547699) for assistance.
        </div>
      )}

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
            <label className="block text-xs font-medium text-gray-700 mb-1">Mobile Number</label>
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="e.g. 9876543210"
              maxLength={20}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Parent / Guardian Name</label>
            <input
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              placeholder="Father's or mother's name"
              maxLength={100}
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

          {/* Fees & Invoices */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>Fee Invoices &amp; Payment History</span>
              </h2>
            </div>
            {payNotice && (
              <div className="mx-6 mt-4 p-3 text-xs bg-blue-50 border border-blue-200 rounded-lg text-blue-900">
                {payNotice}
              </div>
            )}
            {invoices.length === 0 ? (
              <p className="p-6 text-sm text-gray-600">
                No fee invoices assigned yet. Once an invoice is generated, you can view and pay it securely here.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {invoices.map((inv) => (
                  <div key={inv.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium text-gray-900">{inv.label} — ₹{inv.amount}</p>
                      <p className="text-xs text-gray-500">
                        {inv.courseTitle} · Due {inv.dueDateIso}
                        {inv.paymentRef ? ` · Ref: ${inv.paymentRef}` : ''}
                      </p>
                    </div>
                    {inv.status === 'paid' ? (
                      <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded">
                        Paid
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handlePayInvoice(inv)}
                        className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
                      >
                        Pay Now
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications & Alerts */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>Notifications &amp; Announcements</span>
              </h2>
              {pushStatus !== 'granted' && pushStatus !== 'unsupported' && (
                <button
                  type="button"
                  onClick={() => void handleEnableNotifications()}
                  className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 cursor-pointer"
                >
                  Enable Alerts
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="p-6 text-sm text-gray-600">
                No announcements yet. Fee reminders, class schedules, and admission updates will appear here.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.slice(0, 6).map((n) => (
                  <div key={n.id} className="px-6 py-3.5 text-sm">
                    <p className="text-xs text-gray-500 capitalize">
                      {n.category} · {formatShortDate(n.createdAt)}
                    </p>
                    <p className="font-medium text-gray-900 mt-0.5">{n.title}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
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
