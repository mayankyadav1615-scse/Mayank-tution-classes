import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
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
  db,
  googleProvider,
  handleFirestoreError,
  isQuotaError,
  testConnection,
} from './lib/firebase';
import {
  calculateFineInr,
  sanitizeId,
  sanitizeIsbn,
  sanitizeText,
} from './lib/validation';
import { STARTER_SYNC_BOOKS, STATIC_LIBRARY_CATALOG } from './data/libraryCatalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { OverviewSection } from './components/OverviewSection';
import { LibrarySection } from './components/LibrarySection';
import { CurriculumSection } from './components/CurriculumSection';
import { CareersSection } from './components/CareersSection';
import { MockTestsSection } from './components/MockTestsSection';
import { StudentDeskSection } from './components/StudentDeskSection';
import type {
  BookClassLevel,
  BookLoan,
  BookStream,
  BookmarkItem,
  ClassLevel,
  LibraryBook,
  MockAttemptRecord,
  NavSection,
  UserProfile,
  UserStream,
} from './types';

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
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [firestoreBooks, setFirestoreBooks] = useState<LibraryBook[]>([]);
  const [myLoans, setMyLoans] = useState<BookLoan[]>([]);
  const [allLoans, setAllLoans] = useState<BookLoan[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [attempts, setAttempts] = useState<MockAttemptRecord[]>([]);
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

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void loadFirestoreBooks();
  }, [authReady, loadFirestoreBooks]);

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
    },
    [],
  );

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setProfile(null);
      setMyLoans([]);
      setAllLoans([]);
      setBookmarks([]);
      setAttempts([]);
      return;
    }
    void loadUserWorkspace(user);
  }, [authReady, user, loadUserWorkspace]);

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
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in to Mayank Tuition Classes.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Could not complete Google sign-in. Please try again.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveSection('overview');
    showToast('Signed out.');
  };

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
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
  }) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: sanitizeText(data.displayName, 100),
        studentClass: data.studentClass,
        stream: data.stream,
        targetExam: sanitizeText(data.targetExam, 80),
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) =>
        prev
          ? { ...prev, ...data }
          : {
              uid: user.uid,
              email: user.email ?? '',
              ...data,
            },
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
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
          userDisplayName={user ? profile?.displayName || user.displayName || 'Student' : null}
          onSignIn={() => void handleSignIn()}
          authLoading={!authReady}
        />

        <main className="flex-1">
          {activeSection === 'overview' && (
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
          )}

          {activeSection === 'library' && (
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
              onRequestSignIn={() => void handleSignIn()}
              onBorrowBook={handleBorrowBook}
              onReturnLoan={handleReturnLoan}
              onToggleBookmark={(item) => void handleToggleBookmark(item)}
              onAddBook={handleAddBook}
              onDeleteBook={handleDeleteBook}
              onSyncStarterBooks={handleSyncStarterBooks}
            />
          )}

          {activeSection === 'curriculum' && (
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
          )}

          {activeSection === 'careers' && (
            <CareersSection
              bookmarks={bookmarks}
              onToggleBookmark={(item) => void handleToggleBookmark(item)}
              onOpenExam={handleOpenExam}
            />
          )}

          {activeSection === 'mocks' && (
            <MockTestsSection
              attempts={attempts}
              isSignedIn={Boolean(user)}
              initialExamId={pendingExamId}
              onClearInitialExam={handleClearInitialExam}
              onSaveAttempt={handleSaveAttempt}
              onRequestSignIn={() => void handleSignIn()}
            />
          )}

          {activeSection === 'desk' && user && (
            <StudentDeskSection
              profile={profile}
              userEmail={user.email}
              isAdmin={isAdmin}
              myLoans={myLoans}
              bookmarks={bookmarks}
              attempts={attempts}
              onSaveProfile={handleSaveProfile}
              onDeleteBookmark={handleDeleteBookmark}
              onUpdateBookmarkNote={handleUpdateBookmarkNote}
              onSignOut={() => void handleSignOut()}
            />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-gray-200 bg-white mt-12">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-gray-600">
            <div>
              <p className="font-display font-semibold text-gray-900">
                Mayank Tuition Classes
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                CBSE Classes 6–12 · Library Management · Career Guidance · Competitive Mock Tests
              </p>
              <p className="text-xs text-gray-600 mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span>Support:</span>
                <a
                  href="mailto:mayankyadav1615@gmail.com"
                  className="hover:text-blue-700 underline-offset-4 hover:underline"
                >
                  mayankyadav1615@gmail.com
                </a>
                <span aria-hidden="true" className="text-gray-300">·</span>
                <a
                  href="tel:7906547699"
                  className="font-mono-tabular hover:text-blue-700 underline-offset-4 hover:underline"
                >
                  7906547699
                </a>
                <span aria-hidden="true" className="text-gray-300">·</span>
                <a
                  href="https://instagram.com/mayankyadav816"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-700 underline-offset-4 hover:underline"
                >
                  @mayankyadav816
                </a>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs">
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
              <span className="text-gray-400">© {new Date().getFullYear()}</span>
            </div>
          </div>
        </footer>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 bg-gray-900 text-white text-sm px-4 py-2.5 rounded-lg shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
