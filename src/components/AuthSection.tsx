import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  MailCheck,
  RefreshCw,
  UserPlus,
  LogIn,
} from 'lucide-react';
import {
  CLASS_LEVELS,
  USER_STREAMS,
  sanitizePhone,
  sanitizeText,
} from '../lib/validation';
import {
  reloadCurrentUser,
  sendAdminVerificationEmail,
  sendResetPasswordEmail,
} from '../lib/firebase';
import { GoogleSignInButton } from './GoogleSignInButton';
import type { ClassLevel, UserStream } from '../types';

type AuthMode = 'login' | 'register' | 'reset';

interface AuthSectionProps {
  isSignedIn: boolean;
  isEmailVerified: boolean;
  userEmail: string | null;
  isSigningInGoogle: boolean;
  onGoogleSignIn: () => Promise<void>;
  onEmailLogin: (email: string, password: string) => Promise<void>;
  onRegisterStudent: (payload: {
    fullName: string;
    email: string;
    password: string;
    mobileNumber: string;
    parentName: string;
    studentClass: ClassLevel;
    stream: UserStream;
    targetExam: string;
  }) => Promise<void>;
  onGoToDesk: () => void;
  onRefreshUser: () => void;
}

export function AuthSection({
  isSignedIn,
  isEmailVerified,
  userEmail,
  isSigningInGoogle,
  onGoogleSignIn,
  onEmailLogin,
  onRegisterStudent,
  onGoToDesk,
  onRefreshUser,
}: AuthSectionProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [parentName, setParentName] = useState('');
  const [studentClass, setStudentClass] = useState<ClassLevel>('Class 10');
  const [stream, setStream] = useState<UserStream>('Secondary (9-10)');
  const [targetExam, setTargetExam] = useState('CBSE Boards');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const showMessage = (kind: 'ok' | 'err', text: string) => {
    setNotice({ kind, text });
  };

  const formatAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('email-already-in-use')) {
      return 'An account with this email already exists. Please sign in or reset your password.';
    }
    if (raw.includes('weak-password')) {
      return 'Please choose a stronger password (at least 6 characters).';
    }
    if (raw.includes('invalid-credential') || raw.includes('wrong-password') || raw.includes('user-not-found')) {
      return 'Incorrect email or password. Please check and try again.';
    }
    if (raw.includes('operation-not-allowed')) {
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method).';
    }
    if (raw.includes('too-many-requests')) {
      return 'Too many attempts. Please wait a moment and try again.';
    }
    return raw || 'Authentication request failed. Please try again.';
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setBusy(true);
    try {
      await onEmailLogin(email.trim(), password);
      setPassword('');
      onGoToDesk();
    } catch (err) {
      showMessage('err', formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const cleanName = sanitizeText(fullName, 100);
    if (cleanName.length < 2) {
      showMessage('err', 'Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      showMessage('err', 'Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      showMessage('err', 'Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await onRegisterStudent({
        fullName: cleanName,
        email: email.trim(),
        password,
        mobileNumber: sanitizePhone(mobileNumber),
        parentName: sanitizeText(parentName, 100),
        studentClass,
        stream,
        targetExam: sanitizeText(targetExam, 80) || 'CBSE Boards',
      });
      setPassword('');
      setConfirmPassword('');
      showMessage(
        'ok',
        'Account created! We sent a verification link to your email address. Please verify it to unlock full student access.',
      );
    } catch (err) {
      showMessage('err', formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!email.trim()) {
      showMessage('err', 'Please enter your registered email address.');
      return;
    }
    setBusy(true);
    try {
      await sendResetPasswordEmail(email.trim());
      showMessage(
        'ok',
        'Password reset link sent. Please check your email inbox (and spam folder).',
      );
    } catch (err) {
      showMessage('err', formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await sendAdminVerificationEmail();
      showMessage('ok', 'Verification email sent. Check your inbox and click the link.');
    } catch (err) {
      showMessage('err', formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const updated = await reloadCurrentUser();
      onRefreshUser();
      if (updated?.emailVerified) {
        showMessage('ok', 'Email verified successfully! Opening your student desk…');
        onGoToDesk();
      } else {
        showMessage('err', 'Your email is not verified yet. Please click the link sent to your inbox.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby="auth-page-heading"
      className="max-w-[560px] mx-auto px-5 md:px-8 py-10 md:py-16"
    >
      <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8 shadow-sm">
        <header className="mb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-blue-700 mb-1.5">
            Mayank Tuition Classes Portal
          </p>
          <h1
            id="auth-page-heading"
            className="font-display text-2xl md:text-3xl font-semibold text-gray-900"
          >
            {isSignedIn
              ? 'Account Ready'
              : mode === 'register'
                ? 'Student Registration'
                : mode === 'reset'
                  ? 'Reset Password'
                  : 'Student & Admin Sign In'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {isSignedIn
              ? `Signed in as ${userEmail ?? 'your account'}.`
              : mode === 'register'
                ? 'Create your personal student account to get a Student ID, save progress, borrow books, and track classes.'
                : mode === 'reset'
                  ? 'Enter your registered email address and we will send a secure password reset link.'
                  : 'Access your Student ID, library loans, mock test history, and uploaded study materials.'}
          </p>
        </header>

        {notice && (
          <div
            role="status"
            className={`mb-5 flex items-start gap-2.5 px-4 py-3 text-sm rounded-lg border ${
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

        {/* Signed-in state (verification prompt if needed) */}
        {isSignedIn ? (
          <div className="space-y-4">
            {!isEmailVerified ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-2.5 text-amber-900 text-sm">
                  <MailCheck className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Verify your email address</p>
                    <p className="text-xs text-amber-800 mt-0.5">
                      Email verification protects your account and unlocks book checkouts, mock test history, and admin permissions.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleCheckVerified()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>I Have Verified</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleResendVerification()}
                    className="px-3.5 py-2 text-xs font-medium text-amber-900 bg-white border border-amber-300 rounded-lg hover:bg-amber-100 disabled:opacity-60 cursor-pointer"
                  >
                    Resend Link
                  </button>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={onGoToDesk}
              className="w-full py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
            >
              Open My Student Desk
            </button>
          </div>
        ) : (
          <>
            {/* Mode tabs */}
            <div className="grid grid-cols-3 gap-1.5 bg-gray-100 p-1 rounded-lg mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setNotice(null);
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setNotice(null);
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('reset');
                  setNotice(null);
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'reset'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Reset
              </button>
            </div>

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-gray-700">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setNotice(null);
                      }}
                      className="text-xs text-blue-700 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    required
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{busy ? 'Signing in…' : 'Sign In'}</span>
                </button>
              </form>
            )}

            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      maxLength={100}
                      placeholder="Student full name"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      maxLength={20}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Parent / Guardian Name
                  </label>
                  <input
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    maxLength={100}
                    placeholder="Father's or mother's name"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Class *
                    </label>
                    <select
                      value={studentClass}
                      onChange={(e) => setStudentClass(e.target.value as ClassLevel)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    >
                      {CLASS_LEVELS.map((cls) => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Stream *
                    </label>
                    <select
                      value={stream}
                      onChange={(e) => setStream(e.target.value as UserStream)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    >
                      {USER_STREAMS.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Target Exam / Goal
                  </label>
                  <input
                    value={targetExam}
                    onChange={(e) => setTargetExam(e.target.value)}
                    maxLength={80}
                    placeholder="CBSE Boards, JEE, NEET, CUET, CA…"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Password *
                    </label>
                    <input
                      required
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Confirm Password *
                    </label>
                    <input
                      required
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{busy ? 'Creating account…' : 'Create Student Account'}</span>
                </button>
              </form>
            )}

            {mode === 'reset' && (
              <form onSubmit={handleReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Registered Email Address
                  </label>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                  <span>{busy ? 'Sending link…' : 'Send Password Reset Link'}</span>
                </button>
              </form>
            )}

            <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
              <div className="h-px bg-gray-200 flex-1" />
              <span>or</span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            <div className="flex justify-center">
              <GoogleSignInButton
                label={isSigningInGoogle ? 'Signing in…' : 'Continue with Google'}
                disabled={isSigningInGoogle || busy}
                onClick={() => void onGoogleSignIn()}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
