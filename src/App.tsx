import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  clearCachedAccessToken,
  db,
  getCachedAccessToken,
  handleFirestoreError,
  isGoogleSigningIn,
  isQuotaError,
  registerWithEmailPassword,
  signInWithEmailPassword,
  signInWithGoogleDrive,
  signOutAccount,
  testConnection,
} from './lib/firebase';
import {
  calculateFineInr,
  generateStudentId,
  sanitizeId,
  sanitizeIsbn,
  sanitizePhone,
  sanitizeText,
} from './lib/validation';
import { STARTER_SYNC_BOOKS, STATIC_LIBRARY_CATALOG } from './data/libraryCatalog';
import { NCERT_PDF_LIBRARY } from './data/ncertPdfLibrary';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { OverviewSection } from './components/OverviewSection';
import { BooksSection } from './components/BooksSection';
import { LibrarySection } from './components/LibrarySection';
import { CurriculumSection } from './components/CurriculumSection';
import { CareersSection } from './components/CareersSection';
import { MockTestsSection } from './components/MockTestsSection';
import { StudentDeskSection } from './components/StudentDeskSection';
import { AuthSection } from './components/AuthSection';
import { AdmissionsSection } from './components/AdmissionsSection';
import { OnlineClassesSection } from './components/OnlineClassesSection';
import { AdminDashboardSection } from './components/AdminDashboardSection';
import { PrivacyPolicySection } from './components/PrivacyPolicySection';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import type {
  AdmissionApplication,
  AdmissionStatus,
  AppNotification,
  ApplicationSettings,
  AuditLogEntry,
  BookClassLevel,
  BookLoan,
  BookStream,
  BookmarkItem,
  ClassLevel,
  Course,
  FeeInvoice,
  LibraryBook,
  MockAttemptRecord,
  NavSection,
  NotificationCategory,
  OnlineClassItem,
  StudentProfile,
  StudyMaterial,
  StudyMaterialType,
  UserProfile,
  UserStream,
} from './types';

const DEFAULT_SETTINGS: ApplicationSettings = {
  centreName: 'Mayank Tuition Classes',
  contactPhone: '7906547699',
  whatsappNumber: '7906547699',
  contactEmail: 'mayankyadav1615@gmail.com',
  address: 'Mayank Tuition Classes',
  instagramHandle: 'mayankyadav816',
  academicSession: '2026–27',
  admissionsOpen: true,
  razorpayMode: 'test',
};

const SECTION_PATHS: Record<NavSection, string> = {
  overview: '/',
  books: '/books',
  library: '/library',
  curriculum: '/curriculum',
  careers: '/careers',
  mocks: '/mock-tests',
  admissions: '/admissions',
  classes: '/classes',
  desk: '/student',
  admin: '/admin',
  login: '/login',
  privacy: '/privacy',
};

function pathToSection(pathname: string): NavSection {
  if (pathname.startsWith('/books')) return 'books';
  if (pathname.startsWith('/library')) return 'library';
  if (pathname.startsWith('/curriculum')) return 'curriculum';
  if (pathname.startsWith('/careers')) return 'careers';
  if (pathname.startsWith('/mock-tests')) return 'mocks';
  if (pathname.startsWith('/admissions')) return 'admissions';
  if (pathname.startsWith('/classes')) return 'classes';
  if (pathname.startsWith('/student')) return 'desk';
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/login')) return 'login';
  if (pathname.startsWith('/privacy')) return 'privacy';
  return 'overview';
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const fn = (value as Timestamp).toDate;
    if (typeof fn === 'function') return fn.call(value);
  }
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeSection = pathToSection(location.pathname);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authRefreshKey, setAuthRefreshKey] = useState(0);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [firestoreBooks, setFirestoreBooks] = useState<LibraryBook[]>([]);
  const [myLoans, setMyLoans] = useState<BookLoan[]>([]);
  const [allLoans, setAllLoans] = useState<BookLoan[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [attempts, setAttempts] = useState<MockAttemptRecord[]>([]);
  const [firestoreMaterials, setFirestoreMaterials] = useState<StudyMaterial[]>([]);
  const [settings, setSettings] = useState<ApplicationSettings>(DEFAULT_SETTINGS);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<OnlineClassItem[]>([]);
  const [myAdmissions, setMyAdmissions] = useState<AdmissionApplication[]>([]);
  const [myInvoices, setMyInvoices] = useState<FeeInvoice[]>([]);
  const [broadcastNotifications, setBroadcastNotifications] = useState<AppNotification[]>([]);
  const [userNotifications, setUserNotifications] = useState<AppNotification[]>([]);
  const [allStudents, setAllStudents] = useState<StudentProfile[]>([]);
  const [allAdmissions, setAllAdmissions] = useState<AdmissionApplication[]>([]);
  const [allInvoices, setAllInvoices] = useState<FeeInvoice[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [driveAccessToken, setDriveAccessToken] = useState<string | null>(null);
  const [isSigningInDrive, setIsSigningInDrive] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Cross-section navigation helpers
  const [libraryClassFilter, setLibraryClassFilter] = useState<BookClassLevel | 'All'>('All');
  const [libraryStreamFilter, setLibraryStreamFilter] = useState<BookStream | 'All'>('All');
  const [pendingExamId, setPendingExamId] = useState<string | null>(null);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  // Test Firestore connectivity once on boot
  useEffect(() => {
    void testConnection();
  }, []);

  // Load non-PII live Firestore books catalog (bounded one-time getDocs matching security rule constraint)
  const loadFirestoreBooks = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'libraryBooks'),
        where('totalCopies', '>=', 0),
        limit(100),
      );
      const snap = await getDocs(q);
      const list: LibraryBook[] = snap.docs.map((d) => {
        const data = d.data();
        const staticMatch = STATIC_LIBRARY_CATALOG.find((s) => s.id === d.id || s.isbn === data.isbn);
        return {
          id: d.id,
          title: String(data.title ?? ''),
          author: String(data.author ?? ''),
          isbn: String(data.isbn ?? ''),
          classLevel: (data.classLevel as BookClassLevel) ?? 'Class 10',
          stream: (data.stream as BookStream) ?? 'Secondary (9-10)',
          subject: String(data.subject ?? ''),
          edition: String(data.edition ?? ''),
          shelfLocation: String(data.shelfLocation ?? ''),
          description: String(data.description ?? ''),
          totalCopies: Number(data.totalCopies ?? 1),
          availableCopies: Number(data.availableCopies ?? 0),
          ownerId: String(data.ownerId ?? ''),
          source: 'firestore',
          chapters: staticMatch?.chapters,
          keyTakeaways: staticMatch?.keyTakeaways,
        };
      });
      setFirestoreBooks(list);
    } catch (error) {
      if (isQuotaError(error)) {
        showToast('Daily Firestore read quota reached. Showing reference catalog.');
      } else {
        console.error('Could not load live library catalog:', error);
      }
    }
  }, [showToast]);

  // Load uploaded study materials matching security rule allowlist
  const loadStudyMaterials = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'studyMaterials'),
        where('materialType', 'in', [
          'NCERT PDF',
          'Notes',
          'Question Paper',
          'Formula Sheet',
          'Sample Paper',
        ]),
        limit(100),
      );
      const snap = await getDocs(q);
      const list: StudyMaterial[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          classLevel: (data.classLevel as BookClassLevel) ?? 'Class 10',
          stream: (data.stream as BookStream) ?? 'Secondary (9-10)',
          subject: String(data.subject ?? ''),
          materialType: (data.materialType as StudyMaterialType) ?? 'Notes',
          fileUrl: String(data.fileUrl ?? ''),
          sourceLabel: String(data.sourceLabel ?? 'Teacher Upload'),
          description: String(data.description ?? ''),
          ownerId: String(data.ownerId ?? ''),
          source: 'firestore',
          createdAt: toDate(data.createdAt),
        };
      });
      setFirestoreMaterials(list);
    } catch (error) {
      if (!isQuotaError(error)) {
        console.error('Could not load uploaded study materials:', error);
      }
    }
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const memToken = getCachedAccessToken();
        if (memToken) setDriveAccessToken(memToken);
        else if (!isGoogleSigningIn()) {
          clearCachedAccessToken();
          setDriveAccessToken(null);
        }
      } else {
        clearCachedAccessToken();
        setDriveAccessToken(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadPublicPlatformData = useCallback(async () => {
    try {
      const settingsSnap = await getDoc(doc(db, 'application_settings', 'global'));
      if (settingsSnap.exists()) {
        const d = settingsSnap.data();
        setSettings({
          centreName: String(d.centreName ?? DEFAULT_SETTINGS.centreName),
          contactPhone: String(d.contactPhone ?? DEFAULT_SETTINGS.contactPhone),
          whatsappNumber: String(d.whatsappNumber ?? DEFAULT_SETTINGS.whatsappNumber),
          contactEmail: String(d.contactEmail ?? DEFAULT_SETTINGS.contactEmail),
          address: String(d.address ?? DEFAULT_SETTINGS.address),
          instagramHandle: String(d.instagramHandle ?? DEFAULT_SETTINGS.instagramHandle),
          academicSession: String(d.academicSession ?? DEFAULT_SETTINGS.academicSession),
          admissionsOpen: d.admissionsOpen !== false,
          razorpayMode: d.razorpayMode === 'live' ? 'live' : 'test',
        });
      }
    } catch {
      // Keep default centre settings if not yet created by admin
    }

    try {
      const coursesQ = query(
        collection(db, 'courses'),
        where('active', 'in', [true, false]),
        limit(50),
      );
      const snap = await getDocs(coursesQ);
      setCourses(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ''),
            classLevel: String(data.classLevel ?? 'Class 10'),
            stream: String(data.stream ?? ''),
            feeAmount: Number(data.feeAmount ?? 0),
            feeCycle: (data.feeCycle as Course['feeCycle']) ?? 'Monthly',
            description: String(data.description ?? ''),
            active: data.active !== false,
            createdAt: toDate(data.createdAt),
          };
        }),
      );
    } catch (err) {
      if (!isQuotaError(err)) {
        console.error('Could not load courses:', err);
      }
    }

    try {
      const classesQ = query(
        collection(db, 'classes'),
        where('durationMinutes', '>=', 0),
        limit(50),
      );
      const snap = await getDocs(classesQ);
      setClasses(
        snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title ?? ''),
              classLevel: String(data.classLevel ?? 'Class 10'),
              subject: String(data.subject ?? ''),
              courseId: String(data.courseId ?? ''),
              teacherName: String(data.teacherName ?? 'Mayank Sir'),
              scheduledAt: String(data.scheduledAt ?? ''),
              durationMinutes: Number(data.durationMinutes ?? 60),
              announcement: String(data.announcement ?? ''),
              recordingAvailable: Boolean(data.recordingAvailable ?? data.hasRecording),
              createdAt: toDate(data.createdAt),
            };
          })
          .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)),
      );
    } catch (err) {
      if (!isQuotaError(err)) {
        console.error('Could not load classes:', err);
      }
    }

    try {
      const notifQ = query(
        collection(db, 'notifications'),
        where('audience', '==', 'all'),
        limit(30),
      );
      const snap = await getDocs(notifQ);
      setBroadcastNotifications(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            audience: 'all',
            userId: '',
            category: (data.category as NotificationCategory) ?? 'announcement',
            title: String(data.title ?? ''),
            message: String(data.message ?? ''),
            createdAt: toDate(data.createdAt),
          };
        }),
      );
    } catch (err) {
      if (!isQuotaError(err)) {
        console.error('Could not load announcements:', err);
      }
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void loadFirestoreBooks();
    void loadStudyMaterials();
    void loadPublicPlatformData();
  }, [authReady, loadFirestoreBooks, loadStudyMaterials, loadPublicPlatformData]);

  // Load user-scoped Firestore data only once auth is ready and signed in
  const loadUserWorkspace = useCallback(
    async (signedInUser: User) => {
      const uid = signedInUser.uid;
      const adminFlag =
        signedInUser.emailVerified &&
        signedInUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

      // 1. User profile
      try {
        const profileRef = doc(db, 'users', uid);
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          const data = snap.data();
          setProfile({
            uid: String(data.uid),
            displayName: String(data.displayName ?? signedInUser.displayName ?? 'Student'),
            email: String(data.email ?? signedInUser.email ?? ''),
            studentClass: (data.studentClass as ClassLevel) ?? 'Class 10',
            stream: (data.stream as UserStream) ?? 'Secondary (9-10)',
            targetExam: String(data.targetExam ?? 'CBSE Boards'),
          });
        } else if (signedInUser.emailVerified && signedInUser.email) {
          const initial: UserProfile = {
            uid,
            displayName: sanitizeText(signedInUser.displayName || 'Student', 100),
            email: sanitizeText(signedInUser.email, 160),
            studentClass: 'Class 10',
            stream: 'Secondary (9-10)',
            targetExam: 'CBSE Boards',
          };
          await setDoc(profileRef, {
            ...initial,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(initial);
        }
      } catch (error) {
        if (!isQuotaError(error)) {
          handleFirestoreError(error, OperationType.GET, `users/${uid}`);
        }
      }

      // 1b. Extended student_profiles record (auto-create if absent)
      try {
        const spRef = doc(db, 'student_profiles', uid);
        const spSnap = await getDoc(spRef);
        if (spSnap.exists()) {
          const data = spSnap.data();
          setStudentProfile({
            uid: String(data.uid),
            studentId: String(data.studentId ?? generateStudentId(uid)),
            fullName: String(data.fullName ?? signedInUser.displayName ?? 'Student'),
            email: String(data.email ?? signedInUser.email ?? ''),
            mobileNumber: String(data.mobileNumber ?? ''),
            studentClass: (data.studentClass as ClassLevel) ?? 'Class 10',
            stream: (data.stream as UserStream) ?? 'Secondary (9-10)',
            targetExam: String(data.targetExam ?? 'CBSE Boards'),
            parentName: String(data.parentName ?? ''),
            admissionDate: String(data.admissionDate ?? ''),
            enrollmentStatus:
              data.enrollmentStatus === 'active' || data.enrollmentStatus === 'suspended'
                ? data.enrollmentStatus
                : 'pending',
            accountStatus: data.accountStatus === 'suspended' ? 'suspended' : 'active',
          });
        } else if (signedInUser.email) {
          const newSp: StudentProfile = {
            uid,
            studentId: generateStudentId(uid),
            fullName: sanitizeText(signedInUser.displayName || 'Student', 100),
            email: sanitizeText(signedInUser.email, 160),
            mobileNumber: '',
            studentClass: 'Class 10',
            stream: 'Secondary (9-10)',
            targetExam: 'CBSE Boards',
            parentName: '',
            admissionDate: new Date().toISOString().slice(0, 10),
            enrollmentStatus: 'pending',
            accountStatus: 'active',
          };
          await setDoc(spRef, {
            ...newSp,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setStudentProfile(newSp);
        }
      } catch (spErr) {
        if (!isQuotaError(spErr)) {
          console.error('Could not load student profile:', spErr);
        }
      }

      // 2. My book loans
      try {
        const loansQ = query(
          collection(db, 'bookLoans'),
          where('userId', '==', uid),
          limit(50),
        );
        const snap = await getDocs(loansQ);
        const rows: BookLoan[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId),
              studentName: String(data.studentName ?? 'Student'),
              bookId: String(data.bookId),
              bookTitle: String(data.bookTitle ?? ''),
              isbn: String(data.isbn ?? ''),
              classLevel: String(data.classLevel ?? ''),
              issuedAt: toDate(data.issuedAt),
              dueDateIso: String(data.dueDateIso ?? ''),
              returnedAt: toDate(data.returnedAt),
                status: (data.status === 'returned' ? 'returned' : 'issued') as BookLoan['status'],
              fineAmount: Number(data.fineAmount ?? 0),
            };
          })
          .sort((a, b) => (b.issuedAt?.getTime() ?? 0) - (a.issuedAt?.getTime() ?? 0));
        setMyLoans(rows);
      } catch (error) {
        if (!isQuotaError(error)) {
          handleFirestoreError(error, OperationType.LIST, 'bookLoans');
        }
      }

      // 3. Admin: all loans
      if (adminFlag) {
        try {
          const allQ = query(collection(db, 'bookLoans'), limit(100));
          const snap = await getDocs(allQ);
          const rows: BookLoan[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                userId: String(data.userId),
                studentName: String(data.studentName ?? 'Student'),
                bookId: String(data.bookId),
                bookTitle: String(data.bookTitle ?? ''),
                isbn: String(data.isbn ?? ''),
                classLevel: String(data.classLevel ?? ''),
                issuedAt: toDate(data.issuedAt),
                dueDateIso: String(data.dueDateIso ?? ''),
                returnedAt: toDate(data.returnedAt),
                  status: (data.status === 'returned' ? 'returned' : 'issued') as BookLoan['status'],
                fineAmount: Number(data.fineAmount ?? 0),
              };
            })
            .sort((a, b) => (b.issuedAt?.getTime() ?? 0) - (a.issuedAt?.getTime() ?? 0));
          setAllLoans(rows);
        } catch (error) {
          console.error('Could not load admin loan ledger:', error);
        }
      } else {
        setAllLoans([]);
      }

      // 4. Bookmarks
      try {
        const bmQ = query(
          collection(db, 'bookmarks'),
          where('userId', '==', uid),
          limit(60),
        );
        const snap = await getDocs(bmQ);
        const rows: BookmarkItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId),
            itemType:
              data.itemType === 'book' || data.itemType === 'career'
                ? data.itemType
                : 'chapter',
            itemId: String(data.itemId ?? d.id),
            title: String(data.title ?? ''),
            subtitle: String(data.subtitle ?? ''),
            notes: String(data.notes ?? ''),
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
          };
        });
        setBookmarks(rows);
      } catch (error) {
        if (!isQuotaError(error)) {
          handleFirestoreError(error, OperationType.LIST, 'bookmarks');
        }
      }

      // 5. Mock attempts
      try {
        const attQ = query(
          collection(db, 'mockAttempts'),
          where('userId', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(40),
        );
        const snap = await getDocs(attQ);
        const rows: MockAttemptRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId),
            examId: String(data.examId ?? ''),
            examName: String(data.examName ?? ''),
            totalQuestions: Number(data.totalQuestions ?? 0),
            attempted: Number(data.attempted ?? 0),
            correct: Number(data.correct ?? 0),
            incorrect: Number(data.incorrect ?? 0),
            score: Number(data.score ?? 0),
            maxScore: Number(data.maxScore ?? 0),
            accuracyPercent: Number(data.accuracyPercent ?? 0),
            timeTakenSeconds: Number(data.timeTakenSeconds ?? 0),
            createdAt: toDate(data.createdAt),
          };
        });
        setAttempts(rows);
      } catch {
        // Fallback unordered query if composite index is still building
        try {
          const fallbackQ = query(
            collection(db, 'mockAttempts'),
            where('userId', '==', uid),
            limit(40),
          );
          const snap = await getDocs(fallbackQ);
          const rows: MockAttemptRecord[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                userId: String(data.userId),
                examId: String(data.examId ?? ''),
                examName: String(data.examName ?? ''),
                totalQuestions: Number(data.totalQuestions ?? 0),
                attempted: Number(data.attempted ?? 0),
                correct: Number(data.correct ?? 0),
                incorrect: Number(data.incorrect ?? 0),
                score: Number(data.score ?? 0),
                maxScore: Number(data.maxScore ?? 0),
                accuracyPercent: Number(data.accuracyPercent ?? 0),
                timeTakenSeconds: Number(data.timeTakenSeconds ?? 0),
                createdAt: toDate(data.createdAt),
              };
            })
            .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
          setAttempts(rows);
        } catch (fallbackErr) {
          console.error('Could not load mock attempts:', fallbackErr);
        }
      }
      // 6. Student Admissions
      try {
        const admQ = query(
          collection(db, 'admissions'),
          where('userId', '==', uid),
          limit(20),
        );
        const snap = await getDocs(admQ);
        const rows: AdmissionApplication[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              applicationId: String(data.applicationId ?? d.id),
              userId: String(data.userId),
              studentName: String(data.studentName ?? ''),
              parentName: String(data.parentName ?? ''),
              mobileNumber: String(data.mobileNumber ?? ''),
              email: String(data.email ?? ''),
              address: String(data.address ?? ''),
              dob: String(data.dob ?? ''),
              classLevel: String(data.classLevel ?? ''),
              courseId: String(data.courseId ?? ''),
              courseTitle: String(data.courseTitle ?? ''),
              previousSchool: String(data.previousSchool ?? ''),
              documentUrl: String(data.documentUrl ?? ''),
              status:
                data.status === 'approved' || data.status === 'rejected'
                  ? data.status
                  : 'pending',
              adminRemarks: String(data.adminRemarks ?? ''),
              createdAt: toDate(data.createdAt),
            };
          })
          .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
        setMyAdmissions(rows);
      } catch (err) {
        if (!isQuotaError(err)) console.error('Could not load student admissions:', err);
      }

      // 7. Student Invoices
      try {
        const invQ = query(
          collection(db, 'invoices'),
          where('userId', '==', uid),
          limit(50),
        );
        const snap = await getDocs(invQ);
        const rows: FeeInvoice[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId),
              studentName: String(data.studentName ?? ''),
              courseTitle: String(data.courseTitle ?? ''),
              label: String(data.label ?? ''),
              amount: Number(data.amount ?? 0),
              dueDateIso: String(data.dueDateIso ?? ''),
              status:
                data.status === 'paid' || data.status === 'overdue' || data.status === 'cancelled'
                  ? data.status
                  : 'pending',
              razorpayOrderId: String(data.razorpayOrderId ?? data.orderId ?? ''),
              paymentRef: String(data.paymentRef ?? ''),
              paidAt: toDate(data.paidAt),
              createdAt: toDate(data.createdAt),
            };
          })
          .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
        setMyInvoices(rows);
      } catch (err) {
        if (!isQuotaError(err)) console.error('Could not load student invoices:', err);
      }

      // 8. User-specific Notifications
      try {
        const unQ = query(
          collection(db, 'notifications'),
          where('userId', '==', uid),
          limit(30),
        );
        const snap = await getDocs(unQ);
        setUserNotifications(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              audience: 'user',
              userId: String(data.userId ?? ''),
              category: (data.category as NotificationCategory) ?? 'announcement',
              title: String(data.title ?? ''),
              message: String(data.message ?? ''),
              createdAt: toDate(data.createdAt),
            };
          }),
        );
      } catch (err) {
        if (!isQuotaError(err)) console.error('Could not load user notifications:', err);
      }

      // 9. Admin RBAC Collections
      if (adminFlag) {
        try {
          const spSnap = await getDocs(query(collection(db, 'student_profiles'), limit(100)));
          setAllStudents(
            spSnap.docs.map((d) => {
              const data = d.data();
              return {
                uid: String(data.uid ?? d.id),
                studentId: String(data.studentId ?? ''),
                fullName: String(data.fullName ?? 'Student'),
                email: String(data.email ?? ''),
                mobileNumber: String(data.mobileNumber ?? ''),
                studentClass: (data.studentClass as ClassLevel) ?? 'Class 10',
                stream: (data.stream as UserStream) ?? 'Secondary (9-10)',
                targetExam: String(data.targetExam ?? 'CBSE Boards'),
                parentName: String(data.parentName ?? ''),
                admissionDate: String(data.admissionDate ?? ''),
                enrollmentStatus:
                  data.enrollmentStatus === 'active' || data.enrollmentStatus === 'suspended'
                    ? data.enrollmentStatus
                    : 'pending',
                accountStatus: data.accountStatus === 'suspended' ? 'suspended' : 'active',
              };
            }),
          );
        } catch (err) {
          console.error('Could not load admin student list:', err);
        }

        try {
          const admSnap = await getDocs(query(collection(db, 'admissions'), limit(100)));
          setAllAdmissions(
            admSnap.docs
              .map((d) => {
                const data = d.data();
                return {
                  id: d.id,
                  applicationId: String(data.applicationId ?? d.id),
                  userId: String(data.userId ?? ''),
                  studentName: String(data.studentName ?? ''),
                  parentName: String(data.parentName ?? ''),
                  mobileNumber: String(data.mobileNumber ?? ''),
                  email: String(data.email ?? ''),
                  address: String(data.address ?? ''),
                  dob: String(data.dob ?? ''),
                  classLevel: String(data.classLevel ?? ''),
                  courseId: String(data.courseId ?? ''),
                  courseTitle: String(data.courseTitle ?? ''),
                  previousSchool: String(data.previousSchool ?? ''),
                  documentUrl: String(data.documentUrl ?? ''),
                  status:
                    data.status === 'approved' || data.status === 'rejected'
                      ? data.status
                      : 'pending',
                  adminRemarks: String(data.adminRemarks ?? ''),
                  createdAt: toDate(data.createdAt),
                };
              })
              .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)),
          );
        } catch (err) {
          console.error('Could not load admin admissions:', err);
        }

        try {
          const invSnap = await getDocs(query(collection(db, 'invoices'), limit(100)));
          setAllInvoices(
            invSnap.docs
              .map((d) => {
                const data = d.data();
                return {
                  id: d.id,
                  userId: String(data.userId ?? ''),
                  studentName: String(data.studentName ?? ''),
                  courseTitle: String(data.courseTitle ?? ''),
                  label: String(data.label ?? ''),
                  amount: Number(data.amount ?? 0),
                  dueDateIso: String(data.dueDateIso ?? ''),
                  status:
                    data.status === 'paid' || data.status === 'overdue' || data.status === 'cancelled'
                      ? data.status
                      : 'pending',
                  razorpayOrderId: String(data.razorpayOrderId ?? data.orderId ?? ''),
                  paymentRef: String(data.paymentRef ?? ''),
                  paidAt: toDate(data.paidAt),
                  createdAt: toDate(data.createdAt),
                };
              })
              .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)),
          );
        } catch (err) {
          console.error('Could not load admin invoices:', err);
        }

        try {
          const logSnap = await getDocs(query(collection(db, 'audit_logs'), limit(100)));
          setAuditLogs(
            logSnap.docs
              .map((d) => {
                const data = d.data();
                return {
                  id: d.id,
                  actorUid: String(data.actorUid ?? ''),
                  actorEmail: String(data.actorEmail ?? ''),
                  action: String(data.action ?? ''),
                  targetType: String(data.targetType ?? ''),
                  targetId: String(data.targetId ?? ''),
                  details: String(data.details ?? ''),
                  createdAt: toDate(data.createdAt),
                };
              })
              .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)),
          );
        } catch (err) {
          console.error('Could not load audit logs:', err);
        }
      } else {
        setAllStudents([]);
        setAllAdmissions([]);
        setAllInvoices([]);
        setAuditLogs([]);
      }
    },
    [],
  );

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setProfile(null);
      setStudentProfile(null);
      setMyLoans([]);
      setAllLoans([]);
      setBookmarks([]);
      setAttempts([]);
      setMyAdmissions([]);
      setMyInvoices([]);
      setUserNotifications([]);
      setAllStudents([]);
      setAllAdmissions([]);
      setAllInvoices([]);
      setAuditLogs([]);
      return;
    }
    void loadUserWorkspace(user);
  }, [authReady, user, authRefreshKey, loadUserWorkspace]);

  // Merge live Firestore books ahead of reference static catalog (deduplicated by ISBN)
  const mergedBooks = useMemo(() => {
    const liveIsbns = new Set(firestoreBooks.map((b) => b.isbn.toLowerCase()));
    const liveIds = new Set(firestoreBooks.map((b) => b.id));
    const remainingStatic = STATIC_LIBRARY_CATALOG.filter(
      (b) => !liveIsbns.has(b.isbn.toLowerCase()) && !liveIds.has(b.id),
    );
    return [...firestoreBooks, ...remainingStatic];
  }, [firestoreBooks]);

  const handleSignIn = async () => {
    setIsSigningInDrive(true);
    try {
      const result = await signInWithGoogleDrive();
      setUser(result.user);
      setDriveAccessToken(result.accessToken);
      showToast('Signed in to Mayank Tuition Classes.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Could not complete Google sign-in. Please allow pop-ups and try again.');
      }
    } finally {
      setIsSigningInDrive(false);
    }
  };

  const mergedMaterials = useMemo(
    () => [...firestoreMaterials, ...NCERT_PDF_LIBRARY],
    [firestoreMaterials],
  );

  const handleEmailPasswordSignIn = async (email: string, password: string) => {
    const signedInUser = await signInWithEmailPassword(email, password);
    setUser(signedInUser);
  };

  const handleAddMaterial = async (material: {
    title: string;
    classLevel: BookClassLevel;
    stream: BookStream;
    subject: string;
    materialType: StudyMaterialType;
    fileUrl: string;
    sourceLabel: string;
    description: string;
  }) => {
    if (!user || !isAdmin) return;
    const matId = generateId('mat');
    try {
      await setDoc(doc(db, 'studyMaterials', matId), {
        ...material,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFirestoreMaterials((prev) => [
        {
          id: matId,
          ...material,
          ownerId: user.uid,
          source: 'firestore',
          createdAt: new Date(),
        },
        ...prev,
      ]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `studyMaterials/${matId}`);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    if (!user || !isAdmin) return;
    try {
      await deleteDoc(doc(db, 'studyMaterials', id));
      setFirestoreMaterials((prev) => prev.filter((m) => m.id !== id));
      showToast('Removed uploaded study material.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `studyMaterials/${id}`);
    }
  };

  const handleDriveTokenExpired = useCallback(() => {
    clearCachedAccessToken();
    setDriveAccessToken(null);
  }, []);

  const handleRegisterStudent = async (payload: {
    fullName: string;
    email: string;
    password: string;
    mobileNumber: string;
    parentName: string;
    studentClass: ClassLevel;
    stream: UserStream;
    targetExam: string;
  }) => {
    const newUser = await registerWithEmailPassword(payload.email, payload.password, payload.fullName);
    const sp: StudentProfile = {
      uid: newUser.uid,
      studentId: generateStudentId(newUser.uid),
      fullName: sanitizeText(payload.fullName, 100),
      email: sanitizeText(newUser.email || payload.email, 160),
      mobileNumber: sanitizePhone(payload.mobileNumber),
      studentClass: payload.studentClass,
      stream: payload.stream,
      targetExam: sanitizeText(payload.targetExam, 80) || 'CBSE Boards',
      parentName: sanitizeText(payload.parentName, 100),
      admissionDate: new Date().toISOString().slice(0, 10),
      enrollmentStatus: 'pending',
      accountStatus: 'active',
    };
    await setDoc(doc(db, 'student_profiles', newUser.uid), {
      ...sp,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    setStudentProfile(sp);
    setUser(newUser);
    showToast(`Student account created (${sp.studentId}).`);
  };

  const handleRefreshUser = useCallback(() => {
    setAuthRefreshKey((k) => k + 1);
    if (auth.currentUser) {
      setUser(auth.currentUser);
    }
  }, []);

  const handleSignOut = async () => {
    await signOutAccount();
    setDriveAccessToken(null);
    navigate('/');
    showToast('Signed out.');
  };

  const handleNavigate = (section: NavSection) => {
    navigate(SECTION_PATHS[section]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookmark = async (item: {
    itemType: 'book' | 'chapter' | 'career';
    itemId: string;
    title: string;
    subtitle: string;
  }) => {
    if (!user) {
      await handleSignIn();
      return;
    }
    const existing = bookmarks.find(
      (b) => b.itemType === item.itemType && b.itemId === item.itemId,
    );
    if (existing) {
      try {
        await deleteDoc(doc(db, 'bookmarks', existing.id));
        setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
        showToast('Removed from saved items.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `bookmarks/${existing.id}`);
      }
      return;
    }

    const docId = sanitizeId(`${user.uid.slice(0, 12)}-${item.itemType}-${item.itemId}`);
    const payload = {
      userId: user.uid,
      itemType: item.itemType,
      itemId: sanitizeId(item.itemId),
      title: sanitizeText(item.title, 160),
      subtitle: sanitizeText(item.subtitle, 200),
      notes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'bookmarks', docId), payload);
      setBookmarks((prev) => [
        {
          id: docId,
          userId: user.uid,
          itemType: item.itemType,
          itemId: payload.itemId,
          title: payload.title,
          subtitle: payload.subtitle,
          notes: '',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        ...prev,
      ]);
      showToast(`Saved "${payload.title}" to My Desk.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `bookmarks/${docId}`);
    }
  };

  const handleBorrowBook = async (book: LibraryBook) => {
    if (!user) {
      await handleSignIn();
      return;
    }
    // If book is not yet synced to Firestore inventory, save as personal reading tracker bookmark
    if (book.source !== 'firestore') {
      await handleToggleBookmark({
        itemType: 'book',
        itemId: book.id,
        title: book.title,
        subtitle: `${book.classLevel} · Reading Tracker (${book.shelfLocation})`,
      });
      return;
    }

    const loanId = generateId('loan');
    const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const dueDateIso = dueDate.toISOString();
    const studentName = sanitizeText(profile?.displayName || user.displayName || 'Student', 100);

    try {
      const batch = writeBatch(db);
      const bookRef = doc(db, 'libraryBooks', book.id);
      const loanRef = doc(db, 'bookLoans', loanId);

      batch.update(bookRef, {
        availableCopies: book.availableCopies - 1,
        lastLoanId: loanId,
        updatedAt: serverTimestamp(),
      });
      batch.set(loanRef, {
        userId: user.uid,
        studentName,
        bookId: book.id,
        bookTitle: sanitizeText(book.title, 160),
        isbn: sanitizeText(book.isbn, 40),
        classLevel: sanitizeText(book.classLevel, 30),
        issuedAt: serverTimestamp(),
        dueDateIso,
        status: 'issued',
        fineAmount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      const newLoan: BookLoan = {
        id: loanId,
        userId: user.uid,
        studentName,
        bookId: book.id,
        bookTitle: book.title,
        isbn: book.isbn,
        classLevel: book.classLevel,
        issuedAt: new Date(),
        dueDateIso,
        returnedAt: null,
        status: 'issued',
        fineAmount: 0,
      };
      setMyLoans((prev) => [newLoan, ...prev]);
      if (isAdmin) setAllLoans((prev) => [newLoan, ...prev]);
      setFirestoreBooks((prev) =>
        prev.map((b) =>
          b.id === book.id ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b,
        ),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `bookLoans/${loanId}`);
    }
  };

  const handleReturnLoan = async (loan: BookLoan) => {
    if (!user) return;
    const fineAmount = calculateFineInr(loan.dueDateIso);
    const matchingBook = firestoreBooks.find((b) => b.id === loan.bookId);

    try {
      const batch = writeBatch(db);
      const loanRef = doc(db, 'bookLoans', loan.id);
      if (matchingBook) {
        const bookRef = doc(db, 'libraryBooks', loan.bookId);
        batch.update(bookRef, {
          availableCopies: Math.min(matchingBook.totalCopies, matchingBook.availableCopies + 1),
          lastLoanId: loan.id,
          updatedAt: serverTimestamp(),
        });
      }
      batch.update(loanRef, {
        status: 'returned',
        returnedAt: serverTimestamp(),
        fineAmount,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      setMyLoans((prev) =>
        prev.map((l) =>
          l.id === loan.id ? { ...l, status: 'returned', returnedAt: new Date(), fineAmount } : l,
        ),
      );
      setAllLoans((prev) =>
        prev.map((l) =>
          l.id === loan.id ? { ...l, status: 'returned', returnedAt: new Date(), fineAmount } : l,
        ),
      );
      if (matchingBook) {
        setFirestoreBooks((prev) =>
          prev.map((b) =>
            b.id === loan.bookId
              ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) }
              : b,
          ),
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookLoans/${loan.id}`);
    }
  };

  const handleAddBook = async (bookData: {
    title: string;
    author: string;
    isbn: string;
    classLevel: BookClassLevel;
    stream: BookStream;
    subject: string;
    edition: string;
    shelfLocation: string;
    description: string;
    totalCopies: number;
  }) => {
    if (!user || !isAdmin) return;
    const bookId = generateId('book');
    try {
      await setDoc(doc(db, 'libraryBooks', bookId), {
        ...bookData,
        isbn: sanitizeIsbn(bookData.isbn),
        availableCopies: bookData.totalCopies,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFirestoreBooks((prev) => [
        {
          id: bookId,
          ...bookData,
          availableCopies: bookData.totalCopies,
          ownerId: user.uid,
          source: 'firestore',
        },
        ...prev,
      ]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `libraryBooks/${bookId}`);
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    if (!user || !isAdmin) return;
    try {
      await deleteDoc(doc(db, 'libraryBooks', bookId));
      setFirestoreBooks((prev) => prev.filter((b) => b.id !== bookId));
      showToast('Removed book from live inventory.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `libraryBooks/${bookId}`);
    }
  };

  const handleSyncStarterBooks = async () => {
    if (!user || !isAdmin) return;
    const batch = writeBatch(db);
    STARTER_SYNC_BOOKS.forEach((book) => {
      batch.set(doc(db, 'libraryBooks', book.id), {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        classLevel: book.classLevel,
        stream: book.stream,
        subject: book.subject,
        edition: book.edition,
        shelfLocation: book.shelfLocation,
        description: book.description,
        totalCopies: book.totalCopies,
        availableCopies: book.availableCopies,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    try {
      await batch.commit();
      await loadFirestoreBooks();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'libraryBooks');
    }
  };

  const handleSaveAttempt = async (
    attempt: Omit<MockAttemptRecord, 'id' | 'userId' | 'createdAt'>,
  ) => {
    if (!user) return;
    const id = generateId('att');
    try {
      await setDoc(doc(db, 'mockAttempts', id), {
        userId: user.uid,
        examId: sanitizeId(attempt.examId),
        examName: sanitizeText(attempt.examName, 100),
        totalQuestions: Math.round(attempt.totalQuestions),
        attempted: Math.round(attempt.attempted),
        correct: Math.round(attempt.correct),
        incorrect: Math.round(attempt.incorrect),
        score: attempt.score,
        maxScore: attempt.maxScore,
        accuracyPercent: attempt.accuracyPercent,
        timeTakenSeconds: Math.round(attempt.timeTakenSeconds),
        createdAt: serverTimestamp(),
      });
      setAttempts((prev) => [
        {
          id,
          userId: user.uid,
          ...attempt,
          createdAt: new Date(),
        },
        ...prev,
      ]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `mockAttempts/${id}`);
    }
  };

  const handleSaveProfile = async (data: {
    displayName: string;
    studentClass: ClassLevel;
    stream: UserStream;
    targetExam: string;
    mobileNumber: string;
    parentName: string;
  }) => {
    if (!user) return;
    const cleanName = sanitizeText(data.displayName, 100);
    const cleanExam = sanitizeText(data.targetExam, 80);
    const cleanMobile = sanitizePhone(data.mobileNumber);
    const cleanParent = sanitizeText(data.parentName, 100);
    try {
      await updateDoc(doc(db, 'student_profiles', user.uid), {
        fullName: cleanName,
        mobileNumber: cleanMobile,
        studentClass: data.studentClass,
        stream: data.stream,
        targetExam: cleanExam,
        parentName: cleanParent,
        updatedAt: serverTimestamp(),
      });
      setStudentProfile((prev) =>
        prev
          ? {
              ...prev,
              fullName: cleanName,
              mobileNumber: cleanMobile,
              studentClass: data.studentClass,
              stream: data.stream,
              targetExam: cleanExam,
              parentName: cleanParent,
            }
          : prev,
      );
      if (user.emailVerified) {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: cleanName,
          studentClass: data.studentClass,
          stream: data.stream,
          targetExam: cleanExam,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev
            ? { ...prev, displayName: cleanName, studentClass: data.studentClass, stream: data.stream, targetExam: cleanExam }
            : {
                uid: user.uid,
                email: user.email ?? '',
                displayName: cleanName,
                studentClass: data.studentClass,
                stream: data.stream,
                targetExam: cleanExam,
              },
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `student_profiles/${user.uid}`);
    }
  };

  const handleUpdateBookmarkNote = async (bookmark: BookmarkItem, notes: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'bookmarks', bookmark.id), {
        notes: sanitizeText(notes, 600),
        updatedAt: serverTimestamp(),
      });
      setBookmarks((prev) =>
        prev.map((b) => (b.id === bookmark.id ? { ...b, notes, updatedAt: new Date() } : b)),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookmarks/${bookmark.id}`);
    }
  };

  const handleDeleteBookmark = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'bookmarks', id));
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `bookmarks/${id}`);
    }
  };

  const mergedNotifications = useMemo(() => {
    const byId = new Map<string, AppNotification>();
    [...broadcastNotifications, ...userNotifications].forEach((n) => {
      byId.set(n.id, n);
    });
    return Array.from(byId.values()).sort(
      (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0),
    );
  }, [broadcastNotifications, userNotifications]);

  const logAudit = async (action: string, targetType: string, targetId: string, details: string) => {
    if (!user || !isAdmin) return;
    const logId = generateId('log');
    try {
      await setDoc(doc(db, 'audit_logs', logId), {
        actorUid: user.uid,
        actorEmail: user.email ?? '',
        action: sanitizeText(action, 100),
        targetType: sanitizeText(targetType, 60),
        targetId: sanitizeText(targetId, 128),
        details: sanitizeText(details, 300),
        createdAt: serverTimestamp(),
      });
      setAuditLogs((prev) => [
        {
          id: logId,
          actorUid: user.uid,
          actorEmail: user.email ?? '',
          action,
          targetType,
          targetId,
          details,
          createdAt: new Date(),
        },
        ...prev,
      ]);
    } catch (err) {
      console.error('Could not write audit log:', err);
    }
  };

  const handleSubmitAdmission = async (payload: {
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
  }): Promise<string> => {
    if (!user) throw new Error('Please sign in first.');
    const year = new Date().getFullYear();
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    const applicationId = `ADM-${year}-${rand}`;
    const docId = applicationId;
    const record = {
      applicationId,
      userId: user.uid,
      studentName: sanitizeText(payload.studentName, 100),
      parentName: sanitizeText(payload.parentName, 100),
      mobileNumber: sanitizePhone(payload.mobileNumber),
      email: sanitizeText(payload.email, 160),
      address: sanitizeText(payload.address, 300),
      dob: sanitizeText(payload.dob, 30),
      classLevel: sanitizeText(payload.classLevel, 30),
      courseId: sanitizeText(payload.courseId, 80),
      courseTitle: sanitizeText(payload.courseTitle, 120),
      previousSchool: sanitizeText(payload.previousSchool, 160),
      documentUrl: sanitizeText(payload.documentUrl, 500),
      status: 'pending' as AdmissionStatus,
      adminRemarks: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'admissions', docId), record);
    const localAdm: AdmissionApplication = {
      id: docId,
      applicationId,
      userId: user.uid,
      studentName: record.studentName,
      parentName: record.parentName,
      mobileNumber: record.mobileNumber,
      email: record.email,
      address: record.address,
      dob: record.dob,
      classLevel: record.classLevel,
      courseId: record.courseId,
      courseTitle: record.courseTitle,
      previousSchool: record.previousSchool,
      documentUrl: record.documentUrl,
      status: 'pending',
      adminRemarks: '',
      createdAt: new Date(),
    };
    setMyAdmissions((prev) => [localAdm, ...prev]);
    if (isAdmin) setAllAdmissions((prev) => [localAdm, ...prev]);
    showToast(`Admission submitted (${applicationId}).`);
    return applicationId;
  };

  const handleUpdateStudentStatus = async (
    uid: string,
    updates: {
      enrollmentStatus: StudentProfile['enrollmentStatus'];
      accountStatus: StudentProfile['accountStatus'];
    },
  ) => {
    if (!user || !isAdmin) return;
    await updateDoc(doc(db, 'student_profiles', uid), {
      enrollmentStatus: updates.enrollmentStatus,
      accountStatus: updates.accountStatus,
      updatedAt: serverTimestamp(),
    });
    setAllStudents((prev) =>
      prev.map((s) => (s.uid === uid ? { ...s, ...updates } : s)),
    );
    if (studentProfile?.uid === uid) {
      setStudentProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    }
    await logAudit(
      'update_student_status',
      'student_profile',
      uid,
      `Enrollment: ${updates.enrollmentStatus}, Account: ${updates.accountStatus}`,
    );
    showToast('Student status updated.');
  };

  const handleDecideAdmission = async (
    adm: AdmissionApplication,
    status: AdmissionStatus,
    remarks: string,
  ) => {
    if (!user || !isAdmin) return;
    const cleanRemarks = sanitizeText(remarks, 300);
    await updateDoc(doc(db, 'admissions', adm.id), {
      status,
      adminRemarks: cleanRemarks,
      updatedAt: serverTimestamp(),
    });
    setAllAdmissions((prev) =>
      prev.map((a) =>
        a.id === adm.id ? { ...a, status, adminRemarks: cleanRemarks } : a,
      ),
    );
    if (status === 'approved') {
      try {
        await updateDoc(doc(db, 'student_profiles', adm.userId), {
          enrollmentStatus: 'active',
          updatedAt: serverTimestamp(),
        });
        setAllStudents((prev) =>
          prev.map((s) => (s.uid === adm.userId ? { ...s, enrollmentStatus: 'active' } : s)),
        );
      } catch (err) {
        console.error('Could not activate student profile on admission approval:', err);
      }
    }
    const notifId = generateId('ntf');
    const title = status === 'approved' ? 'Admission Approved' : 'Admission Update';
    const message =
      status === 'approved'
        ? `Your application ${adm.applicationId} for ${adm.courseTitle} has been approved. Live class links are now unlocked.`
        : `Your application ${adm.applicationId} status is now ${status}.${cleanRemarks ? ` Remarks: ${cleanRemarks}` : ''}`;
    try {
      await setDoc(doc(db, 'notifications', notifId), {
        audience: 'user',
        userId: adm.userId,
        category: 'admission',
        title,
        message: sanitizeText(message, 500),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Could not send admission notification:', err);
    }
    await logAudit(
      `admission_${status}`,
      'admission',
      adm.id,
      `${adm.studentName} (${adm.applicationId}) -> ${status}`,
    );
    showToast(`Admission marked ${status}.`);
  };

  const handleAddCourse = async (course: Omit<Course, 'id' | 'createdAt'>) => {
    if (!user || !isAdmin) return;
    const courseId = generateId('crs');
    await setDoc(doc(db, 'courses', courseId), {
      title: sanitizeText(course.title, 120),
      classLevel: sanitizeText(course.classLevel, 30),
      stream: sanitizeText(course.stream, 60),
      feeAmount: Math.max(0, Number(course.feeAmount) || 0),
      feeCycle: course.feeCycle,
      description: sanitizeText(course.description, 400),
      active: Boolean(course.active),
      createdAt: serverTimestamp(),
    });
    setCourses((prev) => [{ id: courseId, ...course, createdAt: new Date() }, ...prev]);
    await logAudit('create_course', 'course', courseId, `${course.title} (₹${course.feeAmount})`);
    showToast('Course added.');
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!user || !isAdmin) return;
    await deleteDoc(doc(db, 'courses', courseId));
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    await logAudit('delete_course', 'course', courseId, 'Course deleted');
    showToast('Course removed.');
  };

  const handleCreateInvoice = async (invoice: {
    userId: string;
    studentName: string;
    courseTitle: string;
    label: string;
    amount: number;
    dueDateIso: string;
  }) => {
    if (!user || !isAdmin) return;
    const invoiceId = generateId('inv');
    const cleanAmount = Math.max(1, Number(invoice.amount) || 0);
    await setDoc(doc(db, 'invoices', invoiceId), {
      userId: invoice.userId,
      studentName: sanitizeText(invoice.studentName, 100),
      courseTitle: sanitizeText(invoice.courseTitle, 120),
      label: sanitizeText(invoice.label, 120),
      amount: cleanAmount,
      dueDateIso: sanitizeText(invoice.dueDateIso, 40),
      status: 'pending',
      razorpayOrderId: '',
      paymentRef: '',
      createdAt: serverTimestamp(),
    });
    const newInv: FeeInvoice = {
      id: invoiceId,
      userId: invoice.userId,
      studentName: invoice.studentName,
      courseTitle: invoice.courseTitle,
      label: invoice.label,
      amount: cleanAmount,
      dueDateIso: invoice.dueDateIso,
      status: 'pending',
      razorpayOrderId: '',
      paymentRef: '',
      paidAt: null,
      createdAt: new Date(),
    };
    setAllInvoices((prev) => [newInv, ...prev]);
    if (invoice.userId === user.uid) setMyInvoices((prev) => [newInv, ...prev]);
    await logAudit(
      'create_invoice',
      'invoice',
      invoiceId,
      `${invoice.studentName} · ${invoice.label} (₹${cleanAmount})`,
    );
    showToast('Fee invoice issued.');
  };

  const handleMarkInvoicePaid = async (invoiceId: string, paymentRef: string) => {
    if (!user || !isAdmin) return;
    const cleanRef = sanitizeText(paymentRef, 120) || 'OFFLINE-CASH';
    await updateDoc(doc(db, 'invoices', invoiceId), {
      status: 'paid',
      paymentRef: cleanRef,
      paidAt: serverTimestamp(),
    });
    setAllInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: 'paid', paymentRef: cleanRef, paidAt: new Date() } : inv,
      ),
    );
    setMyInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: 'paid', paymentRef: cleanRef, paidAt: new Date() } : inv,
      ),
    );
    await logAudit('mark_invoice_paid', 'invoice', invoiceId, `Ref: ${cleanRef}`);
    showToast('Invoice marked paid.');
  };

  const handleAddClass = async (cls: {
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
  }) => {
    if (!user || !isAdmin) return;
    const classId = generateId('cls');
    const duration = Math.min(480, Math.max(1, Math.round(cls.durationMinutes || 60)));
    const hasMeetingLink = Boolean(cls.meetUrl.trim());
    const recordingAvailable = Boolean(cls.recordingUrl.trim());
    await setDoc(doc(db, 'classes', classId), {
      title: sanitizeText(cls.title, 140),
      classLevel: sanitizeText(cls.classLevel, 30),
      subject: sanitizeText(cls.subject, 80),
      courseId: sanitizeText(cls.courseId, 80),
      teacherName: sanitizeText(cls.teacherName, 100),
      scheduledAt: sanitizeText(cls.scheduledAt, 40),
      durationMinutes: duration,
      announcement: sanitizeText(cls.announcement, 300),
      hasMeetingLink,
      recordingAvailable,
      createdAt: serverTimestamp(),
    });
    if (hasMeetingLink || recordingAvailable) {
      await setDoc(doc(db, 'class_links', classId), {
        classId,
        meetUrl: sanitizeText(cls.meetUrl, 500),
        recordingUrl: sanitizeText(cls.recordingUrl, 500),
        updatedAt: serverTimestamp(),
      });
    }
    setClasses((prev) =>
      [
        {
          id: classId,
          title: cls.title,
          classLevel: cls.classLevel,
          subject: cls.subject,
          courseId: cls.courseId,
          teacherName: cls.teacherName,
          scheduledAt: cls.scheduledAt,
          durationMinutes: duration,
          announcement: cls.announcement,
          recordingAvailable,
          createdAt: new Date(),
        },
        ...prev,
      ].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)),
    );
    await logAudit('schedule_class', 'class', classId, `${cls.title} (${cls.classLevel})`);
    showToast('Online class scheduled.');
  };

  const handleDeleteClass = async (classId: string) => {
    if (!user || !isAdmin) return;
    await deleteDoc(doc(db, 'classes', classId));
    try {
      await deleteDoc(doc(db, 'class_links', classId));
    } catch {
      // Link doc may not exist
    }
    setClasses((prev) => prev.filter((c) => c.id !== classId));
    await logAudit('delete_class', 'class', classId, 'Class removed');
    showToast('Class deleted.');
  };

  const handleSendNotification = async (payload: {
    audience: 'all' | 'user';
    userId: string;
    category: NotificationCategory;
    title: string;
    message: string;
  }) => {
    if (!user || !isAdmin) return;
    const notifId = generateId('ntf');
    const cleanTitle = sanitizeText(payload.title, 140);
    const cleanMessage = sanitizeText(payload.message, 500);
    await setDoc(doc(db, 'notifications', notifId), {
      audience: payload.audience,
      userId: payload.audience === 'user' ? payload.userId : '',
      category: payload.category,
      title: cleanTitle,
      message: cleanMessage,
      createdAt: serverTimestamp(),
    });
    const newItem: AppNotification = {
      id: notifId,
      audience: payload.audience,
      userId: payload.audience === 'user' ? payload.userId : '',
      category: payload.category,
      title: cleanTitle,
      message: cleanMessage,
      createdAt: new Date(),
    };
    if (payload.audience === 'all') {
      setBroadcastNotifications((prev) => [newItem, ...prev]);
    } else if (payload.userId === user.uid) {
      setUserNotifications((prev) => [newItem, ...prev]);
    }
    await logAudit('send_notification', 'notification', notifId, `${payload.category}: ${cleanTitle}`);
    showToast('Notification published.');
  };

  const handleSaveSettings = async (next: ApplicationSettings) => {
    if (!user || !isAdmin) return;
    const clean: ApplicationSettings = {
      centreName: sanitizeText(next.centreName, 100) || DEFAULT_SETTINGS.centreName,
      contactPhone: sanitizePhone(next.contactPhone) || DEFAULT_SETTINGS.contactPhone,
      whatsappNumber: sanitizePhone(next.whatsappNumber) || DEFAULT_SETTINGS.whatsappNumber,
      contactEmail: sanitizeText(next.contactEmail, 160) || DEFAULT_SETTINGS.contactEmail,
      address: sanitizeText(next.address, 240),
      instagramHandle: sanitizeText(next.instagramHandle.replace(/^@/, ''), 60),
      academicSession: sanitizeText(next.academicSession, 40),
      admissionsOpen: Boolean(next.admissionsOpen),
      razorpayMode: next.razorpayMode === 'live' ? 'live' : 'test',
    };
    await setDoc(doc(db, 'application_settings', 'global'), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    setSettings(clean);
    await logAudit('update_settings', 'settings', 'global', `WhatsApp: ${clean.whatsappNumber}, Mode: ${clean.razorpayMode}`);
    showToast('Centre settings saved.');
  };

  const handleClearInitialExam = useCallback(() => {
    setPendingExamId(null);
  }, []);

  const handleOpenExam = (examId: string) => {
    setPendingExamId(examId);
    handleNavigate('mocks');
  };

  const handleOpenExamForStream = (stream: UserStream) => {
    const map: Record<UserStream, string> = {
      'Foundation (6-8)': 'cbse-10-booster',
      'Secondary (9-10)': 'cbse-10-booster',
      'Science (PCM)': 'jee-main',
      'Science (PCB)': 'neet-ug',
      Commerce: 'ca-foundation',
      Humanities: 'clat-ug',
    };
    handleOpenExam(map[stream]);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#f7f8fa] text-gray-900">
        <Navbar
          activeSection={activeSection}
          onNavigate={handleNavigate}
          userDisplayName={user ? studentProfile?.fullName || profile?.displayName || user.displayName || 'Student' : null}
          onSignIn={() => handleNavigate('login')}
          authLoading={!authReady}
        />

        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <OverviewSection
                  totalCatalogBooks={mergedBooks.length}
                  onNavigate={handleNavigate}
                  onSelectStream={(stream) => {
                    setLibraryClassFilter('All');
                    setLibraryStreamFilter(stream);
                    handleNavigate('library');
                  }}
                  onOpenExam={handleOpenExam}
                />
              }
            />

            <Route
              path="/books"
              element={
                <BooksSection
                  studyMaterials={mergedMaterials}
                  isSignedIn={Boolean(user)}
                  isEmailVerified={Boolean(user?.emailVerified)}
                  userEmail={user?.email ?? null}
                  isAdmin={isAdmin}
                  driveAccessToken={driveAccessToken}
                  isSigningInDrive={isSigningInDrive}
                  onRequestGoogleSignIn={handleSignIn}
                  onEmailPasswordSignIn={handleEmailPasswordSignIn}
                  onAddMaterial={handleAddMaterial}
                  onDeleteMaterial={handleDeleteMaterial}
                  onDriveTokenExpired={handleDriveTokenExpired}
                />
              }
            />

            <Route
              path="/library"
              element={
                <LibrarySection
                  books={mergedBooks}
                  myLoans={myLoans}
                  allLoans={allLoans}
                  bookmarks={bookmarks}
                  isSignedIn={Boolean(user)}
                  isAdmin={isAdmin}
                  initialClassFilter={libraryClassFilter}
                  initialStreamFilter={libraryStreamFilter}
                  onClearInitialFilters={() => {
                    setLibraryClassFilter('All');
                    setLibraryStreamFilter('All');
                  }}
                  onRequestSignIn={() => handleNavigate('login')}
                  onBorrowBook={handleBorrowBook}
                  onReturnLoan={handleReturnLoan}
                  onToggleBookmark={(item) => void handleToggleBookmark(item)}
                  onAddBook={handleAddBook}
                  onDeleteBook={handleDeleteBook}
                  onSyncStarterBooks={handleSyncStarterBooks}
                  driveAccessToken={driveAccessToken}
                  isSigningInDrive={isSigningInDrive}
                  onConnectDrive={handleSignIn}
                  onDriveTokenExpired={handleDriveTokenExpired}
                  studyMaterials={mergedMaterials}
                  isEmailVerified={Boolean(user?.emailVerified)}
                  userEmail={user?.email ?? null}
                  onEmailPasswordSignIn={handleEmailPasswordSignIn}
                  onAddMaterial={handleAddMaterial}
                  onDeleteMaterial={handleDeleteMaterial}
                />
              }
            />

            <Route
              path="/curriculum"
              element={
                <CurriculumSection
                  bookmarks={bookmarks}
                  onToggleBookmark={(item) => void handleToggleBookmark(item)}
                  onFindBooksForClass={(cls) => {
                    setLibraryStreamFilter('All');
                    setLibraryClassFilter(cls);
                    handleNavigate('library');
                  }}
                  onOpenExamForStream={handleOpenExamForStream}
                />
              }
            />

            <Route
              path="/careers"
              element={
                <CareersSection
                  bookmarks={bookmarks}
                  onToggleBookmark={(item) => void handleToggleBookmark(item)}
                  onOpenExam={handleOpenExam}
                />
              }
            />

            <Route
              path="/mock-tests"
              element={
                <MockTestsSection
                  attempts={attempts}
                  isSignedIn={Boolean(user)}
                  initialExamId={pendingExamId}
                  onClearInitialExam={handleClearInitialExam}
                  onSaveAttempt={handleSaveAttempt}
                  onRequestSignIn={() => handleNavigate('login')}
                />
              }
            />

            <Route
              path="/admissions"
              element={
                <AdmissionsSection
                  isSignedIn={Boolean(user)}
                  studentProfile={studentProfile}
                  courses={courses}
                  myAdmissions={myAdmissions}
                  settings={settings}
                  onRequestLogin={() => handleNavigate('login')}
                  onSubmitAdmission={handleSubmitAdmission}
                />
              }
            />

            <Route
              path="/classes"
              element={
                <OnlineClassesSection
                  classes={classes}
                  isSignedIn={Boolean(user)}
                  isAdmin={isAdmin}
                  studentProfile={studentProfile}
                  onRequestLogin={() => handleNavigate('login')}
                  onGoToAdmissions={() => handleNavigate('admissions')}
                />
              }
            />

            <Route
              path="/privacy"
              element={<PrivacyPolicySection settings={settings} />}
            />

            <Route
              path="/admin"
              element={
                <AdminDashboardSection
                  isSignedIn={Boolean(user)}
                  isAdmin={isAdmin}
                  students={allStudents}
                  admissions={allAdmissions}
                  courses={courses}
                  invoices={allInvoices}
                  classes={classes}
                  auditLogs={auditLogs}
                  settings={settings}
                  onRequestLogin={() => handleNavigate('login')}
                  onUpdateStudentStatus={handleUpdateStudentStatus}
                  onDecideAdmission={handleDecideAdmission}
                  onAddCourse={handleAddCourse}
                  onDeleteCourse={handleDeleteCourse}
                  onCreateInvoice={handleCreateInvoice}
                  onMarkInvoicePaid={handleMarkInvoicePaid}
                  onAddClass={handleAddClass}
                  onDeleteClass={handleDeleteClass}
                  onSendNotification={handleSendNotification}
                  onSaveSettings={handleSaveSettings}
                />
              }
            />

            <Route
              path="/login"
              element={
                <AuthSection
                  isSignedIn={Boolean(user)}
                  isEmailVerified={Boolean(user?.emailVerified)}
                  userEmail={user?.email ?? null}
                  isSigningInGoogle={isSigningInDrive}
                  onGoogleSignIn={handleSignIn}
                  onEmailLogin={handleEmailPasswordSignIn}
                  onRegisterStudent={handleRegisterStudent}
                  onGoToDesk={() => handleNavigate('desk')}
                  onRefreshUser={handleRefreshUser}
                />
              }
            />

            <Route
              path="/student"
              element={
                user ? (
                  <StudentDeskSection
                    profile={profile}
                    studentProfile={studentProfile}
                    userEmail={user.email}
                    isEmailVerified={Boolean(user.emailVerified)}
                    isAdmin={isAdmin}
                    myLoans={myLoans}
                    bookmarks={bookmarks}
                    attempts={attempts}
                    invoices={myInvoices}
                    notifications={mergedNotifications}
                    onNavigate={handleNavigate}
                    onSaveProfile={handleSaveProfile}
                    onDeleteBookmark={handleDeleteBookmark}
                    onUpdateBookmarkNote={handleUpdateBookmarkNote}
                    onRefreshUser={handleRefreshUser}
                    onSignOut={() => void handleSignOut()}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-gray-200 bg-white mt-12">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-gray-600">
            <div>
              <p className="font-display font-semibold text-gray-900">
                {settings.centreName}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                CBSE Classes 6–12 · Library Management · Career Guidance · Competitive Mock Tests
              </p>
              <p className="text-xs text-gray-600 mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span>Support:</span>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-blue-700 underline-offset-4 hover:underline"
                >
                  {settings.contactEmail}
                </a>
                <span aria-hidden="true" className="text-gray-300">·</span>
                <a
                  href={`tel:${settings.contactPhone}`}
                  className="font-mono-tabular hover:text-blue-700 underline-offset-4 hover:underline"
                >
                  {settings.contactPhone}
                </a>
                {settings.instagramHandle && (
                  <>
                    <span aria-hidden="true" className="text-gray-300">·</span>
                    <a
                      href={`https://instagram.com/${settings.instagramHandle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-700 underline-offset-4 hover:underline"
                    >
                      @{settings.instagramHandle}
                    </a>
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => handleNavigate('books')}
                className="hover:text-gray-900 cursor-pointer"
              >
                Books
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('classes')}
                className="hover:text-gray-900 cursor-pointer"
              >
                Classes
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('admissions')}
                className="hover:text-gray-900 cursor-pointer"
              >
                Admissions
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('library')}
                className="hover:text-gray-900 cursor-pointer"
              >
                Library
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('curriculum')}
                className="hover:text-gray-900 cursor-pointer"
              >
                Curriculum
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('careers')}
                className="hover:text-gray-900 cursor-pointer"
              >
                Careers
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('mocks')}
                className="hover:text-gray-900 cursor-pointer"
              >
                Mock Tests
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('privacy')}
                className="hover:text-gray-900 cursor-pointer"
              >
                Privacy
              </button>
              <PWAInstallButton />
            </div>
          </div>
          <div className="border-t border-gray-100 bg-gray-50/60">
            <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <img
                  src="/assets/aistudio/1798573441010_23e5d520.png"
                  alt="Mayank Yadav, Founder of Mayank Tuition Classes"
                  className="w-[56px] h-[72px] aspect-[7/9] rounded-md object-cover object-top border border-gray-300 bg-white shadow-xs shrink-0"
                />
                <div className="leading-snug">
                  <p className="font-display text-sm font-semibold text-gray-900">
                    Mayank Yadav
                  </p>
                  <p className="text-xs text-gray-600">
                    Founder, {settings.centreName}
                  </p>
                </div>
              </div>
              <p className="text-xs text-gray-500">
                © {new Date().getFullYear()} {settings.centreName}. All rights reserved.
              </p>
            </div>
          </div>
        </footer>

        <WhatsAppWidget settings={settings} />
        <OfflineIndicator />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 right-5 z-50 bg-gray-900 text-white text-sm px-4 py-2.5 rounded-lg shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
