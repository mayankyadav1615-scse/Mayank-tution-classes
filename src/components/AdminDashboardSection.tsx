import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  Search,
  Trash2,
  Plus,
} from 'lucide-react';
import { CLASS_LEVELS, formatShortDate, sanitizeText } from '../lib/validation';
import type {
  AdmissionApplication,
  AdmissionStatus,
  ApplicationSettings,
  AuditLogEntry,
  Course,
  FeeCycle,
  FeeInvoice,
  NotificationCategory,
  OnlineClassItem,
  StudentProfile,
} from '../types';

type AdminTab =
  | 'overview'
  | 'students'
  | 'admissions'
  | 'courses'
  | 'classes'
  | 'notifications'
  | 'settings'
  | 'audit';

interface AdminDashboardSectionProps {
  isSignedIn: boolean;
  isAdmin: boolean;
  students: StudentProfile[];
  admissions: AdmissionApplication[];
  courses: Course[];
  invoices: FeeInvoice[];
  classes: OnlineClassItem[];
  auditLogs: AuditLogEntry[];
  settings: ApplicationSettings;
  onRequestLogin: () => void;
  onUpdateStudentStatus: (
    uid: string,
    updates: { enrollmentStatus: StudentProfile['enrollmentStatus']; accountStatus: StudentProfile['accountStatus'] },
  ) => Promise<void>;
  onDecideAdmission: (adm: AdmissionApplication, status: AdmissionStatus, remarks: string) => Promise<void>;
  onAddCourse: (course: Omit<Course, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteCourse: (courseId: string) => Promise<void>;
  onCreateInvoice: (invoice: {
    userId: string;
    studentName: string;
    courseTitle: string;
    label: string;
    amount: number;
    dueDateIso: string;
  }) => Promise<void>;
  onMarkInvoicePaid: (invoiceId: string, paymentRef: string) => Promise<void>;
  onAddClass: (cls: {
    title: string;
    classLevel: string;
    subject: string;
    courseId: string;
    teacherName: string;
    scheduledAt: string;
    durationMinutes: number;
    announcement: string;
    meetUrl: string;
    recordingUrl: string;
  }) => Promise<void>;
  onDeleteClass: (classId: string) => Promise<void>;
  onSendNotification: (payload: {
    audience: 'all' | 'user';
    userId: string;
    category: NotificationCategory;
    title: string;
    message: string;
  }) => Promise<void>;
  onSaveSettings: (next: ApplicationSettings) => Promise<void>;
}

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'students', label: 'Students' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'courses', label: 'Courses & Fees' },
  { id: 'classes', label: 'Classes' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'settings', label: 'Settings' },
  { id: 'audit', label: 'Audit Logs' },
];

export function AdminDashboardSection(props: AdminDashboardSectionProps) {
  const {
    isSignedIn,
    isAdmin,
    students,
    admissions,
    courses,
    invoices,
    classes,
    auditLogs,
    settings,
    onRequestLogin,
  } = props;

  const [tab, setTab] = useState<AdminTab>('overview');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});

  // Course form
  const [courseTitle, setCourseTitle] = useState('');
  const [courseClass, setCourseClass] = useState('Class 10');
  const [courseStream, setCourseStream] = useState('Secondary (9-10)');
  const [courseFee, setCourseFee] = useState('1500');
  const [courseCycle, setCourseCycle] = useState<FeeCycle>('Monthly');
  const [courseDesc, setCourseDesc] = useState('');

  // Invoice form
  const [invUserId, setInvUserId] = useState('');
  const [invLabel, setInvLabel] = useState('Monthly Tuition Fee');
  const [invCourse, setInvCourse] = useState('Regular CBSE Batch');
  const [invAmount, setInvAmount] = useState('1500');
  const [invDue, setInvDue] = useState('');

  // Class form
  const [clsTitle, setClsTitle] = useState('');
  const [clsLevel, setClsLevel] = useState('Class 10');
  const [clsSubject, setClsSubject] = useState('Mathematics');
  const [clsTeacher, setClsTeacher] = useState('Mayank Yadav');
  const [clsWhen, setClsWhen] = useState('');
  const [clsDuration, setClsDuration] = useState('60');
  const [clsAnnounce, setClsAnnounce] = useState('');
  const [clsMeetUrl, setClsMeetUrl] = useState('');
  const [clsRecUrl, setClsRecUrl] = useState('');

  // Notification form
  const [notifAudience, setNotifAudience] = useState<'all' | 'user'>('all');
  const [notifUser, setNotifUser] = useState('');
  const [notifCategory, setNotifCategory] = useState<NotificationCategory>('announcement');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');

  // Settings form
  const [draftSettings, setDraftSettings] = useState<ApplicationSettings>(settings);

  const flash = (kind: 'ok' | 'err', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 4500);
  };

  const kpis = useMemo(() => {
    const activeStudents = students.filter(
      (s) => s.enrollmentStatus === 'active' && s.accountStatus === 'active',
    ).length;
    const pendingAdmissions = admissions.filter((a) => a.status === 'pending').length;
    const feeCollected = invoices
      .filter((i) => i.status === 'paid')
      .reduce((sum, i) => sum + i.amount, 0);
    const feePending = invoices
      .filter((i) => i.status === 'pending' || i.status === 'overdue')
      .reduce((sum, i) => sum + i.amount, 0);
    return {
      totalStudents: students.length,
      activeStudents,
      pendingAdmissions,
      feeCollected,
      feePending,
    };
  }, [students, admissions, invoices]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.studentClass.toLowerCase().includes(q),
    );
  }, [students, search]);

  if (!isSignedIn || !isAdmin) {
    return (
      <section className="max-w-[600px] mx-auto px-5 md:px-8 py-16 text-center">
        <div className="bg-white border border-gray-200 rounded-xl p-8 space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold text-gray-900">
            Administrator Access Required
          </h1>
          <p className="text-sm text-gray-600">
            This dashboard is protected by backend Firestore security rules and is accessible only to verified administrator accounts.
          </p>
          <button
            type="button"
            onClick={onRequestLogin}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
          >
            {isSignedIn ? 'Switch Account' : 'Admin Sign In'}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-12 space-y-6">
      <header className="border-b border-gray-200 pb-5">
        <p className="text-xs font-medium uppercase tracking-wider text-blue-700 mb-1">
          Role-Based Admin Console
        </p>
        <h1 className="font-display text-3xl font-semibold text-gray-900">
          Admin Dashboard
        </h1>
      </header>

      {notice && (
        <div
          role="status"
          className={`flex items-center gap-2 px-4 py-3 text-sm rounded-lg border ${
            notice.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {notice.kind === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Single-line scrollable tab bar */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-sm font-medium rounded-t-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === t.id
                ? 'bg-blue-700 text-white'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="font-mono-tabular text-2xl font-semibold text-gray-900">{kpis.totalStudents}</p>
            <p className="text-xs text-gray-600 mt-1">Total Students</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="font-mono-tabular text-2xl font-semibold text-emerald-700">{kpis.activeStudents}</p>
            <p className="text-xs text-gray-600 mt-1">Active Students</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="font-mono-tabular text-2xl font-semibold text-amber-700">{kpis.pendingAdmissions}</p>
            <p className="text-xs text-gray-600 mt-1">Pending Admissions</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="font-mono-tabular text-2xl font-semibold text-gray-900">₹{kpis.feeCollected}</p>
            <p className="text-xs text-gray-600 mt-1">Fees Collected</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="font-mono-tabular text-2xl font-semibold text-red-700">₹{kpis.feePending}</p>
            <p className="text-xs text-gray-600 mt-1">Pending Fees</p>
          </div>
        </div>
      )}

      {/* STUDENTS */}
      {tab === 'students' && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <Search className="w-4 h-4 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, ID, email, or class…"
              className="flex-1 text-sm bg-transparent focus:outline-none"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Name &amp; Contact</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Enrollment</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStudents.map((s) => (
                  <tr key={s.uid}>
                    <td className="px-4 py-3 font-mono-tabular text-xs">{s.studentId}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{s.fullName}</p>
                      <p className="text-xs text-gray-500">{s.email} {s.mobileNumber ? `· ${s.mobileNumber}` : ''}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{s.studentClass}</td>
                    <td className="px-4 py-3 text-xs capitalize">{s.enrollmentStatus}</td>
                    <td className="px-4 py-3 text-xs capitalize">{s.accountStatus}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      {s.enrollmentStatus !== 'active' && (
                        <button
                          type="button"
                          onClick={() =>
                            void props
                              .onUpdateStudentStatus(s.uid, { enrollmentStatus: 'active', accountStatus: 'active' })
                              .then(() => flash('ok', `Activated ${s.fullName}.`))
                          }
                          className="px-2.5 py-1 text-xs font-medium text-white bg-emerald-600 rounded hover:bg-emerald-700 cursor-pointer"
                        >
                          Activate
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          void props
                            .onUpdateStudentStatus(s.uid, {
                              enrollmentStatus: s.accountStatus === 'active' ? 'suspended' : 'active',
                              accountStatus: s.accountStatus === 'active' ? 'suspended' : 'active',
                            })
                            .then(() => flash('ok', `Updated account status for ${s.fullName}.`))
                        }
                        className="px-2.5 py-1 text-xs font-medium text-gray-700 border border-gray-300 rounded hover:bg-gray-50 cursor-pointer"
                      >
                        {s.accountStatus === 'active' ? 'Suspend' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADMISSIONS */}
      {tab === 'admissions' && (
        <div className="space-y-3">
          {admissions.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-sm text-gray-500">
              No admission applications submitted yet.
            </div>
          ) : (
            admissions.map((adm) => (
              <div key={adm.id} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono-tabular text-xs text-gray-500">{adm.applicationId} · {formatShortDate(adm.createdAt)}</p>
                    <h3 className="font-display text-lg font-semibold text-gray-900">
                      {adm.studentName} — {adm.courseTitle}
                    </h3>
                    <p className="text-xs text-gray-600">
                      Parent: {adm.parentName} · {adm.mobileNumber} · {adm.email} · {adm.classLevel}
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded bg-gray-100 text-gray-800">
                    {adm.status}
                  </span>
                </div>
                {adm.status === 'pending' && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
                    <input
                      value={remarksMap[adm.id] ?? ''}
                      onChange={(e) => setRemarksMap((p) => ({ ...p, [adm.id]: e.target.value }))}
                      placeholder="Optional remarks for student…"
                      className="flex-1 px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-gray-50"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void props
                          .onDecideAdmission(adm, 'approved', sanitizeText(remarksMap[adm.id] ?? '', 300))
                          .then(() => flash('ok', `Approved ${adm.applicationId}.`))
                      }
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void props
                          .onDecideAdmission(adm, 'rejected', sanitizeText(remarksMap[adm.id] ?? '', 300))
                          .then(() => flash('ok', `Rejected ${adm.applicationId}.`))
                      }
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* COURSES & FEES */}
      {tab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void props
                .onAddCourse({
                  title: sanitizeText(courseTitle, 120),
                  classLevel: courseClass,
                  stream: courseStream,
                  feeAmount: Math.max(0, Number(courseFee) || 0),
                  feeCycle: courseCycle,
                  description: sanitizeText(courseDesc, 600),
                  active: true,
                })
                .then(() => {
                  setCourseTitle('');
                  setCourseDesc('');
                  flash('ok', 'Course added.');
                });
            }}
            className="bg-white border border-gray-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-semibold text-gray-900">Add Course / Batch</h2>
            <input required value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="Course title (e.g. Class 10 Maths & Science)" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <div className="grid grid-cols-2 gap-3">
              <select value={courseClass} onChange={(e) => setCourseClass(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50">
                {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input value={courseStream} onChange={(e) => setCourseStream(e.target.value)} placeholder="Stream" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" min={0} value={courseFee} onChange={(e) => setCourseFee(e.target.value)} placeholder="Fee (INR)" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
              <select value={courseCycle} onChange={(e) => setCourseCycle(e.target.value as FeeCycle)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50">
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Annual">Annual</option>
                <option value="One-time">One-time</option>
              </select>
            </div>
            <input value={courseDesc} onChange={(e) => setCourseDesc(e.target.value)} placeholder="Short description" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer">
              <Plus className="w-4 h-4" aria-hidden="true" /> Create Course
            </button>

            <div className="pt-4 border-t border-gray-100 space-y-2">
              {courses.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs border border-gray-100 rounded-lg p-2.5">
                  <span><strong>{c.title}</strong> · ₹{c.feeAmount}/{c.feeCycle}</span>
                  <button type="button" onClick={() => void props.onDeleteCourse(c.id)} className="text-gray-400 hover:text-red-700 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const stu = students.find((s) => s.uid === invUserId);
              if (!stu) {
                flash('err', 'Please select a student first.');
                return;
              }
              void props
                .onCreateInvoice({
                  userId: stu.uid,
                  studentName: stu.fullName,
                  courseTitle: sanitizeText(invCourse, 120),
                  label: sanitizeText(invLabel, 120),
                  amount: Math.max(1, Number(invAmount) || 1),
                  dueDateIso: invDue || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
                })
                .then(() => flash('ok', `Invoice issued to ${stu.fullName}.`));
            }}
            className="bg-white border border-gray-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-semibold text-gray-900">Issue Fee Invoice</h2>
            <select required value={invUserId} onChange={(e) => setInvUserId(e.target.value)} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50">
              <option value="">Select Student…</option>
              {students.map((s) => (
                <option key={s.uid} value={s.uid}>{s.fullName} ({s.studentId})</option>
              ))}
            </select>
            <input required value={invLabel} onChange={(e) => setInvLabel(e.target.value)} placeholder="Invoice label" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <input required value={invCourse} onChange={(e) => setInvCourse(e.target.value)} placeholder="Course title" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" min={1} value={invAmount} onChange={(e) => setInvAmount(e.target.value)} placeholder="Amount (INR)" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
              <input type="date" value={invDue} onChange={(e) => setInvDue(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            </div>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer">
              Create Invoice
            </button>

            <div className="pt-4 border-t border-gray-100 space-y-2 max-h-60 overflow-y-auto">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between gap-2 text-xs border border-gray-100 rounded-lg p-2.5">
                  <div>
                    <p className="font-medium text-gray-900">{inv.studentName} — ₹{inv.amount}</p>
                    <p className="text-gray-500">{inv.label} · {inv.status}</p>
                  </div>
                  {inv.status !== 'paid' && (
                    <button
                      type="button"
                      onClick={() =>
                        void props
                          .onMarkInvoicePaid(inv.id, `OFFLINE-${Date.now().toString(36).toUpperCase()}`)
                          .then(() => flash('ok', 'Marked paid with receipt reference.'))
                      }
                      className="px-2.5 py-1 bg-emerald-600 text-white rounded cursor-pointer whitespace-nowrap"
                    >
                      Mark Paid
                    </button>
                  )}
                </div>
              ))}
            </div>
          </form>
        </div>
      )}

      {/* CLASSES */}
      {tab === 'classes' && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-gray-900">Schedule Online Class</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void props
                .onAddClass({
                  title: sanitizeText(clsTitle, 140),
                  classLevel: clsLevel,
                  subject: sanitizeText(clsSubject, 80),
                  courseId: courses[0]?.id ?? 'general',
                  teacherName: sanitizeText(clsTeacher, 100),
                  scheduledAt: clsWhen || new Date().toISOString(),
                  durationMinutes: Math.max(15, Number(clsDuration) || 60),
                  announcement: sanitizeText(clsAnnounce, 400),
                  meetUrl: clsMeetUrl.trim(),
                  recordingUrl: clsRecUrl.trim(),
                })
                .then(() => {
                  setClsTitle('');
                  setClsAnnounce('');
                  setClsMeetUrl('');
                  setClsRecUrl('');
                  flash('ok', 'Class scheduled. Meeting link stored privately.');
                });
            }}
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
          >
            <input required value={clsTitle} onChange={(e) => setClsTitle(e.target.value)} placeholder="Class topic (e.g. Trigonometry Live Revision)" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <select value={clsLevel} onChange={(e) => setClsLevel(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50">
              {CLASS_LEVELS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input required value={clsSubject} onChange={(e) => setClsSubject(e.target.value)} placeholder="Subject" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <input required value={clsTeacher} onChange={(e) => setClsTeacher(e.target.value)} placeholder="Teacher name" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <input type="datetime-local" value={clsWhen} onChange={(e) => setClsWhen(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <input type="number" min={15} max={240} value={clsDuration} onChange={(e) => setClsDuration(e.target.value)} placeholder="Duration (mins)" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <input type="url" value={clsMeetUrl} onChange={(e) => setClsMeetUrl(e.target.value)} placeholder="Private Google Meet URL (https://…)" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <input type="url" value={clsRecUrl} onChange={(e) => setClsRecUrl(e.target.value)} placeholder="Optional Recording URL (https://…)" className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <input value={clsAnnounce} onChange={(e) => setClsAnnounce(e.target.value)} placeholder="Announcement / homework note" className="md:col-span-2 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            <button type="submit" className="w-fit px-5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer">
              Publish Class
            </button>
          </form>
          <div className="pt-4 border-t border-gray-100 space-y-2">
            {classes.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm border border-gray-100 rounded-lg p-3">
                <span><strong>{c.title}</strong> · {c.classLevel} · {c.subject}</span>
                <button type="button" onClick={() => void props.onDeleteClass(c.id)} className="text-gray-400 hover:text-red-700 cursor-pointer">
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NOTIFICATIONS */}
      {tab === 'notifications' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void props
              .onSendNotification({
                audience: notifAudience,
                userId: notifAudience === 'user' ? notifUser : 'all',
                category: notifCategory,
                title: sanitizeText(notifTitle, 140),
                message: sanitizeText(notifMsg, 500),
              })
              .then(() => {
                setNotifTitle('');
                setNotifMsg('');
                flash('ok', 'Notification published to students.');
              });
          }}
          className="bg-white border border-gray-200 rounded-xl p-6 max-w-2xl space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-gray-900">Send Announcement / Reminder</h2>
          <div className="grid grid-cols-2 gap-3">
            <select value={notifAudience} onChange={(e) => setNotifAudience(e.target.value as 'all' | 'user')} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50">
              <option value="all">All Students (Broadcast)</option>
              <option value="user">Specific Student</option>
            </select>
            <select value={notifCategory} onChange={(e) => setNotifCategory(e.target.value as NotificationCategory)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50">
              <option value="announcement">Announcement</option>
              <option value="fee">Fee Reminder</option>
              <option value="class">Upcoming Class</option>
              <option value="material">New Study Material</option>
              <option value="admission">Admission Update</option>
            </select>
          </div>
          {notifAudience === 'user' && (
            <select required value={notifUser} onChange={(e) => setNotifUser(e.target.value)} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50">
              <option value="">Choose student…</option>
              {students.map((s) => (
                <option key={s.uid} value={s.uid}>{s.fullName} ({s.studentId})</option>
              ))}
            </select>
          )}
          <input required value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} placeholder="Headline" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
          <textarea required rows={3} value={notifMsg} onChange={(e) => setNotifMsg(e.target.value)} placeholder="Message details…" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
          <button type="submit" className="px-5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer">
            Send Notification
          </button>
        </form>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void props.onSaveSettings(draftSettings).then(() => flash('ok', 'Centre settings saved.'));
          }}
          className="bg-white border border-gray-200 rounded-xl p-6 max-w-2xl space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-gray-900">Centre Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Centre Name</label>
              <input value={draftSettings.centreName} onChange={(e) => setDraftSettings({ ...draftSettings, centreName: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Academic Session</label>
              <input value={draftSettings.academicSession} onChange={(e) => setDraftSettings({ ...draftSettings, academicSession: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Contact Phone</label>
              <input value={draftSettings.contactPhone} onChange={(e) => setDraftSettings({ ...draftSettings, contactPhone: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">WhatsApp Number</label>
              <input value={draftSettings.whatsappNumber} onChange={(e) => setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Support Email</label>
              <input type="email" value={draftSettings.contactEmail} onChange={(e) => setDraftSettings({ ...draftSettings, contactEmail: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Instagram Handle</label>
              <input value={draftSettings.instagramHandle} onChange={(e) => setDraftSettings({ ...draftSettings, instagramHandle: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Centre Address</label>
            <input value={draftSettings.address} onChange={(e) => setDraftSettings({ ...draftSettings, address: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50" />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={draftSettings.admissionsOpen}
              onChange={(e) => setDraftSettings({ ...draftSettings, admissionsOpen: e.target.checked })}
            />
            Accepting Online Admissions
          </label>
          <p className="text-xs text-gray-500">
            Payment Gateway Mode: <strong className="uppercase">{draftSettings.razorpayMode}</strong> (Razorpay API secrets stay safely in server Secrets panel).
          </p>
          <button type="submit" className="px-5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer">
            Save Settings
          </button>
        </form>
      )}

      {/* AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="divide-y divide-gray-100">
            {auditLogs.length === 0 ? (
              <p className="p-8 text-center text-sm text-gray-500">No audit entries recorded yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-4 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-gray-900">{log.action} · {log.targetType} ({log.targetId})</p>
                    <p className="text-gray-500">{log.details} — by {log.actorEmail}</p>
                  </div>
                  <span className="font-mono-tabular text-gray-400">{formatShortDate(log.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
