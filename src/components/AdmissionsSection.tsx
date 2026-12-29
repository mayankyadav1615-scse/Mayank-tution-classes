import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
} from 'lucide-react';
import {
  CLASS_LEVELS,
  formatShortDate,
  sanitizePhone,
  sanitizeText,
} from '../lib/validation';
import type {
  AdmissionApplication,
  ApplicationSettings,
  Course,
  StudentProfile,
} from '../types';

interface AdmissionsSectionProps {
  isSignedIn: boolean;
  studentProfile: StudentProfile | null;
  courses: Course[];
  myAdmissions: AdmissionApplication[];
  settings: ApplicationSettings;
  onRequestLogin: () => void;
  onSubmitAdmission: (payload: {
    studentName: string;
    parentName: string;
    mobileNumber: string;
    email: string;
    address: string;
    dob: string;
    classLevel: string;
    courseId: string;
    courseTitle: string;
    previousSchool: string;
    documentUrl: string;
  }) => Promise<string>;
}

export function AdmissionsSection({
  isSignedIn,
  studentProfile,
  courses,
  myAdmissions,
  settings,
  onRequestLogin,
  onSubmitAdmission,
}: AdmissionsSectionProps) {
  const activeCourses = courses.filter((c) => c.active);
  const [studentName, setStudentName] = useState(studentProfile?.fullName ?? '');
  const [parentName, setParentName] = useState(studentProfile?.parentName ?? '');
  const [mobileNumber, setMobileNumber] = useState(studentProfile?.mobileNumber ?? '');
  const [email, setEmail] = useState(studentProfile?.email ?? '');
  const [address, setAddress] = useState('');
  const [dob, setDob] = useState('');
  const [classLevel, setClassLevel] = useState<string>(studentProfile?.studentClass ?? 'Class 10');
  const [courseId, setCourseId] = useState<string>(activeCourses[0]?.id ?? 'general-cbse');
  const [previousSchool, setPreviousSchool] = useState('');
  const [documentUrl, setDocumentUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const whatsappDigits = settings.whatsappNumber.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/91${whatsappDigits.slice(-10)}?text=${encodeURIComponent(
    `Hello ${settings.centreName}, I would like to enquire about admission for ${classLevel}.`,
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!isSignedIn) {
      onRequestLogin();
      return;
    }

    const cleanName = sanitizeText(studentName, 100);
    const cleanParent = sanitizeText(parentName, 100);
    const cleanMobile = sanitizePhone(mobileNumber);
    const cleanDoc = documentUrl.trim();
    if (cleanName.length < 2 || cleanParent.length < 2 || cleanMobile.length < 8) {
      setNotice({ kind: 'err', text: 'Please fill in student name, parent name, and a valid mobile number.' });
      return;
    }
    if (cleanDoc && !cleanDoc.startsWith('https://')) {
      setNotice({ kind: 'err', text: 'Document link must start with https://' });
      return;
    }

    const selectedCourse = activeCourses.find((c) => c.id === courseId);
    const finalCourseId = selectedCourse ? selectedCourse.id : `cbse-${classLevel.toLowerCase().replace(/\s+/g, '-')}`;
    const finalCourseTitle = selectedCourse ? selectedCourse.title : `CBSE ${classLevel} Tuition Batch`;

    const duplicate = myAdmissions.find(
      (a) => a.courseId === finalCourseId && a.status === 'pending',
    );
    if (duplicate) {
      setNotice({
        kind: 'err',
        text: `You already have a pending application (${duplicate.applicationId}) for ${finalCourseTitle}.`,
      });
      return;
    }

    setBusy(true);
    try {
      const appId = await onSubmitAdmission({
        studentName: cleanName,
        parentName: cleanParent,
        mobileNumber: cleanMobile,
        email: sanitizeText(email || studentProfile?.email || '', 160),
        address: sanitizeText(address, 300),
        dob: sanitizeText(dob, 30),
        classLevel,
        courseId: finalCourseId,
        courseTitle: finalCourseTitle,
        previousSchool: sanitizeText(previousSchool, 200),
        documentUrl: cleanDoc.slice(0, 600),
      });
      setAddress('');
      setPreviousSchool('');
      setDocumentUrl('');
      setNotice({
        kind: 'ok',
        text: `Application submitted successfully! Your Application ID is ${appId}. Track status below or in your Student Desk.`,
      });
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not submit application. Please try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby="admissions-heading"
      className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-12 space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-blue-700 mb-2">
            Session {settings.academicSession}
          </p>
          <h1
            id="admissions-heading"
            className="font-display text-3xl md:text-4xl font-semibold text-gray-900"
          >
            Online Admission Form
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-2 max-w-2xl">
            Apply for CBSE Class 6–12 classroom or online tuition batches. Receive a unique Application ID and track approval status directly from your account.
          </p>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors w-fit shrink-0"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>Admission Enquiry</span>
        </a>
      </header>

      {!settings.admissionsOpen && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-900">
          Online admissions for the current batch are temporarily paused. Please contact support via WhatsApp or call {settings.contactPhone}.
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-2.5 px-4 py-3 text-sm rounded-lg border ${
            notice.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {notice.kind === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
            <h2 className="font-display text-xl font-semibold text-gray-900">
              Applicant Details
            </h2>
            {!isSignedIn && (
              <button
                type="button"
                onClick={onRequestLogin}
                className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
              >
                Sign in first to track status
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Student Full Name *</label>
              <input
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                maxLength={100}
                placeholder="Full name"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Father's / Mother's Name *</label>
              <input
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                maxLength={100}
                placeholder="Parent / Guardian name"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Mobile Number *</label>
              <input
                required
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                maxLength={20}
                placeholder="10-digit mobile number"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email Address *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={160}
                placeholder="student@example.com"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Class *</label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              >
                {CLASS_LEVELS.map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Course / Batch</label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              >
                {activeCourses.length === 0 ? (
                  <option value="general-cbse">CBSE {classLevel} Regular Batch</option>
                ) : (
                  activeCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} (₹{c.feeAmount}/{c.feeCycle})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Address</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              maxLength={300}
              placeholder="House/street, city, PIN code"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Previous School &amp; Score</label>
              <input
                value={previousSchool}
                onChange={(e) => setPreviousSchool(e.target.value)}
                maxLength={200}
                placeholder="School name & last percentage"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Optional Document Link (HTTPS)</label>
              <input
                type="url"
                value={documentUrl}
                onChange={(e) => setDocumentUrl(e.target.value)}
                maxLength={600}
                placeholder="https://drive.google.com/…"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy || !settings.admissionsOpen}
            className="w-full py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
          >
            {!isSignedIn
              ? 'Sign In to Submit Application'
              : busy
                ? 'Submitting…'
                : 'Submit Admission Application'}
          </button>
        </form>

        {/* Application Status Tracker */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-gray-900">
              Your Applications
            </h2>
          </div>

          {!isSignedIn ? (
            <div className="p-6 text-sm text-gray-600 space-y-3">
              <p>Sign in with your student account to submit and track admission applications securely.</p>
              <button
                type="button"
                onClick={onRequestLogin}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Sign In / Register
              </button>
            </div>
          ) : myAdmissions.length === 0 ? (
            <p className="p-6 text-sm text-gray-600">
              No admission applications submitted yet. Complete the form to receive your Application ID.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {myAdmissions.map((adm) => (
                <div key={adm.id} className="p-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-gray-900">
                      {adm.applicationId}
                    </span>
                    <span
                      className={`text-xs font-medium capitalize px-2 py-0.5 rounded-full ${
                        adm.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : adm.status === 'rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {adm.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{adm.courseTitle}</p>
                  <p className="text-xs text-gray-500">
                    {adm.classLevel} · Submitted {formatShortDate(adm.createdAt)}
                  </p>
                  {adm.adminRemarks && (
                    <p className="text-xs text-gray-700 bg-gray-50 border border-gray-100 rounded-lg p-2.5 mt-2">
                      Note: {adm.adminRemarks}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
