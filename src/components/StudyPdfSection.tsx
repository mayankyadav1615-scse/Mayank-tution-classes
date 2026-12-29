import { useMemo, useRef, useState } from 'react';
import {
  Search,
  ExternalLink,
  FileText,
  Upload,
  Plus,
  Trash2,
  Lock,
  CheckCircle2,
  AlertCircle,
  Mail,
} from 'lucide-react';
import {
  BOOK_CLASS_LEVELS,
  BOOK_STREAMS,
  sanitizeText,
} from '../lib/validation';
import {
  uploadDriveFile,
  DriveAuthError,
} from '../lib/driveApi';
import { sendAdminVerificationEmail } from '../lib/firebase';
import {
  OFFICIAL_CBSE_SQP_URL,
  OFFICIAL_NCERT_EXEMPLAR_URL,
  OFFICIAL_NCERT_TEXTBOOKS_URL,
} from '../data/ncertPdfLibrary';
import { GoogleSignInButton } from './GoogleSignInButton';
import type {
  BookClassLevel,
  BookStream,
  StudyMaterial,
  StudyMaterialType,
} from '../types';

const MATERIAL_TYPES: StudyMaterialType[] = [
  'NCERT PDF',
  'Notes',
  'Question Paper',
  'Formula Sheet',
  'Sample Paper',
];

interface StudyPdfSectionProps {
  materials: StudyMaterial[];
  isSignedIn: boolean;
  isEmailVerified: boolean;
  userEmail: string | null;
  isAdmin: boolean;
  driveAccessToken: string | null;
  isSigningInDrive: boolean;
  onRequestGoogleSignIn: () => Promise<void>;
  onEmailPasswordSignIn: (email: string, password: string) => Promise<void>;
  onAddMaterial: (material: {
    title: string;
    classLevel: BookClassLevel;
    stream: BookStream;
    subject: string;
    materialType: StudyMaterialType;
    fileUrl: string;
    sourceLabel: string;
    description: string;
  }) => Promise<void>;
  onDeleteMaterial: (id: string) => Promise<void>;
  onDriveTokenExpired: () => void;
}

export function StudyPdfSection({
  materials,
  isSignedIn,
  isEmailVerified,
  userEmail,
  isAdmin,
  driveAccessToken,
  isSigningInDrive,
  onRequestGoogleSignIn,
  onEmailPasswordSignIn,
  onAddMaterial,
  onDeleteMaterial,
  onDriveTokenExpired,
}: StudyPdfSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<BookClassLevel | 'All'>('All');
  const [streamFilter, setStreamFilter] = useState<BookStream | 'All'>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<StudyMaterialType | 'All'>('All');
  const [showTeacherPanel, setShowTeacherPanel] = useState(false);

  // Teacher email/password login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [verifySent, setVerifySent] = useState(false);

  // Upload study content form state
  const [title, setTitle] = useState('');
  const [classLevel, setClassLevel] = useState<BookClassLevel>('Class 10');
  const [stream, setStream] = useState<BookStream>('Secondary (9-10)');
  const [subject, setSubject] = useState('');
  const [materialType, setMaterialType] = useState<StudyMaterialType>('Notes');
  const [fileUrl, setFileUrl] = useState('');
  const [sourceLabel, setSourceLabel] = useState('Teacher Upload');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  const flash = (kind: 'ok' | 'err', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 5000);
  };

  const subjectOptions = useMemo(() => {
    const unique = new Set<string>();
    materials.forEach((m) => {
      if (m.subject.trim()) unique.add(m.subject.trim());
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [materials]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return materials.filter((item) => {
      if (classFilter !== 'All' && item.classLevel !== classFilter && item.classLevel !== 'All Classes') {
        return false;
      }
      if (streamFilter !== 'All' && item.stream !== streamFilter) return false;
      if (subjectFilter !== 'All' && item.subject !== subjectFilter) return false;
      if (typeFilter !== 'All' && item.materialType !== typeFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.classLevel.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [materials, searchQuery, classFilter, streamFilter, subjectFilter, typeFilter]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setNotice(null);
    try {
      await onEmailPasswordSignIn(loginEmail, loginPassword);
      setLoginPassword('');
      flash('ok', 'Signed in with email and password.');
    } catch (err) {
      flash(
        'err',
        err instanceof Error
          ? err.message
          : 'Invalid login ID or password. Make sure Email/Password sign-in is enabled in Firebase Console.',
      );
    } finally {
      setLoginBusy(false);
    }
  };

  const handleSendVerify = async () => {
    try {
      await sendAdminVerificationEmail();
      setVerifySent(true);
      flash('ok', 'Verification email sent. Check your inbox and sign in again after verifying.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not send verification email.');
    }
  };

  const handleDrivePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !driveAccessToken) return;
    setBusy('drive-upload');
    try {
      const uploaded = await uploadDriveFile(driveAccessToken, file);
      const link = uploaded.webViewLink || `https://drive.google.com/file/d/${uploaded.id}/view`;
      setFileUrl(link);
      setSourceLabel('Google Drive');
      if (!title.trim()) {
        setTitle(file.name.replace(/\.pdf$/i, ''));
      }
      flash('ok', `Uploaded "${file.name}" to Google Drive. Review the details and click Publish below.`);
    } catch (err) {
      if (err instanceof DriveAuthError) onDriveTokenExpired();
      flash('err', err instanceof Error ? err.message : 'Google Drive upload failed.');
    } finally {
      setBusy(null);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = fileUrl.trim();
    if (!cleanUrl.startsWith('https://')) {
      flash('err', 'Please provide a valid HTTPS download link (or upload via Google Drive).');
      return;
    }
    const cleanTitle = sanitizeText(title, 160);
    const cleanSubject = sanitizeText(subject, 80);
    if (cleanTitle.length < 2 || cleanSubject.length < 2) {
      flash('err', 'Please enter a book/note title and subject.');
      return;
    }
    setBusy('publish');
    try {
      await onAddMaterial({
        title: cleanTitle,
        classLevel,
        stream,
        subject: cleanSubject,
        materialType,
        fileUrl: cleanUrl.slice(0, 600),
        sourceLabel: sanitizeText(sourceLabel, 60) || 'Teacher Upload',
        description: sanitizeText(description, 500),
      });
      setTitle('');
      setSubject('');
      setFileUrl('');
      setDescription('');
      flash('ok', `Published "${cleanTitle}" for students to download.`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not publish study material.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header banner with Teacher Upload toggle */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-semibold text-gray-900">
            CBSE NCERT PDF Library (Class 6–12)
          </h2>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Every CBSE NCERT textbook from Class 6 to 12 across all subjects, languages, electives, Exemplar problems, and Board Sample Papers — linked directly to the official government download portals, plus teacher-uploaded PDFs and notes.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
            <a
              href={OFFICIAL_NCERT_TEXTBOOKS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline underline-offset-4"
            >
              <span>NCERT Textbooks Portal</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href={OFFICIAL_NCERT_EXEMPLAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline underline-offset-4"
            >
              <span>NCERT Exemplar Portal</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href={OFFICIAL_CBSE_SQP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline underline-offset-4"
            >
              <span>CBSE Sample Papers</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowTeacherPanel((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 w-fit ${
            showTeacherPanel
              ? 'bg-gray-900 text-white hover:bg-gray-800'
              : 'bg-blue-700 text-white hover:bg-blue-800'
          }`}
        >
          <Lock className="w-4 h-4" aria-hidden="true" />
          <span>{showTeacherPanel ? 'Hide Teacher Login' : 'Teacher Upload Login'}</span>
        </button>
      </div>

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

      {/* Teacher Login & Study Content Upload Panel */}
      {showTeacherPanel && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-7 space-y-6">
          {!isSignedIn ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <form onSubmit={handleLoginSubmit} className="md:col-span-7 space-y-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-gray-900">
                    Sign In with Login ID &amp; Password
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    Use your Firebase Authentication email login ID and password to upload study PDFs and notes.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Login ID (Email)
                  </label>
                  <input
                    required
                    type="email"
                    autoComplete="username"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="mayankyadav1615@gmail.com"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    required
                    type="password"
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                >
                  {loginBusy ? 'Signing In…' : 'Login to Upload Content'}
                </button>
              </form>

              <div className="md:col-span-5 md:border-l md:border-gray-100 md:pl-7 space-y-4">
                <h4 className="text-sm font-semibold text-gray-900">
                  Or continue with Google
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Signing in with Google also connects Google Drive so you can upload PDF files straight from your computer and publish them in one click.
                </p>
                <GoogleSignInButton
                  onClick={() => void onRequestGoogleSignIn()}
                  disabled={isSigningInDrive}
                  label={isSigningInDrive ? 'Connecting…' : 'Sign in with Google'}
                />
                <p className="text-xs text-gray-500 leading-relaxed pt-2 border-t border-gray-100">
                  First-time email/password setup: enable <strong>Email/Password</strong> under Firebase Console → Authentication → Sign-in method, and add <strong>mayankyadav1615@gmail.com</strong> with your chosen password.
                </p>
              </div>
            </div>
          ) : !isEmailVerified ? (
            <div className="space-y-3">
              <h3 className="font-display text-xl font-semibold text-gray-900">
                Verify your email address
              </h3>
              <p className="text-sm text-gray-600 max-w-xl">
                You are signed in as <span className="font-medium text-gray-900">{userEmail}</span>, but uploading content requires a verified email address for security.
              </p>
              <button
                type="button"
                disabled={verifySent}
                onClick={() => void handleSendVerify()}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{verifySent ? 'Verification Email Sent' : 'Send Verification Email'}</span>
              </button>
            </div>
          ) : !isAdmin ? (
            <p className="text-sm text-gray-600">
              Signed in as <span className="font-medium text-gray-900">{userEmail}</span>. Uploading official study materials is restricted to the Mayank Tuition Classes administrator account.
            </p>
          ) : (
            <form onSubmit={handlePublish} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-semibold text-gray-900">
                    Publish Study PDF or Notes
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Logged in as {userEmail} · Upload directly to Google Drive or paste any HTTPS PDF URL.
                  </p>
                </div>

                <div>
                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf,.pdf,.doc,.docx,.ppt,.pptx"
                    className="hidden"
                    onChange={(e) => void handleDrivePdfUpload(e)}
                  />
                  {driveAccessToken ? (
                    <button
                      type="button"
                      disabled={busy === 'drive-upload'}
                      onClick={() => pdfInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-blue-800 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{busy === 'drive-upload' ? 'Uploading…' : 'Upload PDF to Google Drive'}</span>
                    </button>
                  ) : (
                    <GoogleSignInButton
                      onClick={() => void onRequestGoogleSignIn()}
                      disabled={isSigningInDrive}
                      label="Connect Drive to Upload PDF"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Title</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Class 12 Electrostatics Hand-Written Notes"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Subject</label>
                  <input
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Physics"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Class</label>
                  <select
                    value={classLevel}
                    onChange={(e) => setClassLevel(e.target.value as BookClassLevel)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
                  >
                    {BOOK_CLASS_LEVELS.map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Stream</label>
                  <select
                    value={stream}
                    onChange={(e) => setStream(e.target.value as BookStream)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
                  >
                    {BOOK_STREAMS.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Material Type</label>
                  <select
                    value={materialType}
                    onChange={(e) => setMaterialType(e.target.value as StudyMaterialType)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
                  >
                    {MATERIAL_TYPES.map((mt) => (
                      <option key={mt} value={mt}>{mt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    PDF / Download URL (HTTPS)
                  </label>
                  <input
                    required
                    type="url"
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Source Label</label>
                  <input
                    value={sourceLabel}
                    onChange={(e) => setSourceLabel(e.target.value)}
                    placeholder="Google Drive"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                  placeholder="Short note on chapters or exam tips included…"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={busy === 'publish'}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{busy === 'publish' ? 'Publishing…' : 'Publish to PDF Library'}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="sm:col-span-2 lg:col-span-4 relative">
          <Search
            className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Class 6–12 NCERT book, subject or notes…"
            aria-label="Search PDF library"
            className="w-full pl-10 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:bg-white"
          />
        </div>
        <div className="lg:col-span-2">
          <select
            value={classFilter}
            aria-label="Filter PDFs by class"
            onChange={(e) => setClassFilter(e.target.value as BookClassLevel | 'All')}
            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg"
          >
            <option value="All">All Classes</option>
            {BOOK_CLASS_LEVELS.map((cls) => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-2">
          <select
            value={subjectFilter}
            aria-label="Filter PDFs by subject"
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg"
          >
            <option value="All">All Subjects</option>
            {subjectOptions.map((subj) => (
              <option key={subj} value={subj}>{subj}</option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-2">
          <select
            value={streamFilter}
            aria-label="Filter PDFs by stream"
            onChange={(e) => setStreamFilter(e.target.value as BookStream | 'All')}
            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg"
          >
            <option value="All">All Streams</option>
            {BOOK_STREAMS.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-2">
          <select
            value={typeFilter}
            aria-label="Filter by material type"
            onChange={(e) => setTypeFilter(e.target.value as StudyMaterialType | 'All')}
            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg"
          >
            <option value="All">All Types</option>
            {MATERIAL_TYPES.map((mt) => (
              <option key={mt} value={mt}>{mt}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-sm text-gray-600 tabular-nums">
        Showing <span className="font-semibold text-gray-900">{filtered.length}</span> of{' '}
        {materials.length} downloadable books &amp; study files
      </p>

      {/* PDF Catalog List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <FileText className="w-8 h-8 text-gray-400 mx-auto mb-3" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-gray-900 mb-1">
            No matching PDFs found
          </h3>
          <p className="text-sm text-gray-600">
            Clear a filter or try searching for another subject or class.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between hover:border-blue-300 transition-colors"
            >
              <div>
                <p className="text-xs text-gray-500 mb-2">
                  {item.classLevel} · {item.subject} · {item.materialType}
                </p>
                <h3 className="font-display text-lg font-semibold text-gray-900 leading-snug mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500 truncate">{item.sourceLabel}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isAdmin && item.source === 'firestore' && (
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => void onDeleteMaterial(item.id)}
                      className="p-2 text-gray-400 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                  <a
                    href={item.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
                  >
                    <span>Download PDF</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
