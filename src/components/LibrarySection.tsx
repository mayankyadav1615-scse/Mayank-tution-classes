import { useMemo, useState } from 'react';
import {
  Search,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Download,
  Plus,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import {
  BOOK_CLASS_LEVELS,
  BOOK_STREAMS,
  calculateFineInr,
  calculateOverdueDays,
  formatShortDate,
  sanitizeIsbn,
  sanitizeText,
} from '../lib/validation';
import { DriveNotesSection } from './DriveNotesSection';
import { StudyPdfSection } from './StudyPdfSection';
import type {
  BookClassLevel,
  BookLoan,
  BookStream,
  BookmarkItem,
  LibraryBook,
  StudyMaterial,
  StudyMaterialType,
} from '../types';

interface LibrarySectionProps {
  books: LibraryBook[];
  myLoans: BookLoan[];
  allLoans: BookLoan[];
  bookmarks: BookmarkItem[];
  isSignedIn: boolean;
  isAdmin: boolean;
  initialClassFilter: BookClassLevel | 'All';
  initialStreamFilter: BookStream | 'All';
  onClearInitialFilters: () => void;
  onRequestSignIn: () => void;
  onBorrowBook: (book: LibraryBook) => Promise<void>;
  onReturnLoan: (loan: BookLoan) => Promise<void>;
  onToggleBookmark: (item: {
    itemType: 'book';
    itemId: string;
    title: string;
    subtitle: string;
  }) => void;
  onAddBook: (bookData: {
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
  }) => Promise<void>;
  onDeleteBook: (bookId: string) => Promise<void>;
  onSyncStarterBooks: () => Promise<void>;
  driveAccessToken: string | null;
  isSigningInDrive: boolean;
  onConnectDrive: () => Promise<void>;
  onDriveTokenExpired: () => void;
  studyMaterials: StudyMaterial[];
  isEmailVerified: boolean;
  userEmail: string | null;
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
}

type LibraryTab = 'catalog' | 'pdfs' | 'loans' | 'drive' | 'admin';

export function LibrarySection({
  books,
  myLoans,
  allLoans,
  bookmarks,
  isSignedIn,
  isAdmin,
  initialClassFilter,
  initialStreamFilter,
  onClearInitialFilters,
  onRequestSignIn,
  onBorrowBook,
  onReturnLoan,
  onToggleBookmark,
  onAddBook,
  onDeleteBook,
  onSyncStarterBooks,
  driveAccessToken,
  isSigningInDrive,
  onConnectDrive,
  onDriveTokenExpired,
  studyMaterials,
  isEmailVerified,
  userEmail,
  onEmailPasswordSignIn,
  onAddMaterial,
  onDeleteMaterial,
}: LibrarySectionProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<BookClassLevel | 'All'>(initialClassFilter);
  const [streamFilter, setStreamFilter] = useState<BookStream | 'All'>(initialStreamFilter);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'out'>('all');
  const [selectedBook, setSelectedBook] = useState<LibraryBook | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Sync incoming navigation filters once applied
  const effectiveClass = initialClassFilter !== 'All' ? initialClassFilter : classFilter;
  const effectiveStream = initialStreamFilter !== 'All' ? initialStreamFilter : streamFilter;

  // Admin add-book form state
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newIsbn, setNewIsbn] = useState('');
  const [newClass, setNewClass] = useState<BookClassLevel>('Class 10');
  const [newStream, setNewStream] = useState<BookStream>('Secondary (9-10)');
  const [newSubject, setNewSubject] = useState('');
  const [newEdition, setNewEdition] = useState('2025-26 Edition');
  const [newShelf, setNewShelf] = useState('');
  const [newCopies, setNewCopies] = useState(5);
  const [newDesc, setNewDesc] = useState('');
  const [syncingStarter, setSyncingStarter] = useState(false);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.filter((b) => b.itemType === 'book').map((b) => b.itemId)),
    [bookmarks],
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((book) => {
      if (effectiveClass !== 'All' && book.classLevel !== effectiveClass && book.classLevel !== 'All Classes') {
        return false;
      }
      if (effectiveStream !== 'All' && book.stream !== effectiveStream) {
        return false;
      }
      if (availabilityFilter === 'available' && book.availableCopies <= 0) return false;
      if (availabilityFilter === 'out' && book.availableCopies > 0) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.subject.toLowerCase().includes(q) ||
        book.shelfLocation.toLowerCase().includes(q)
      );
    });
  }, [books, searchQuery, effectiveClass, effectiveStream, availabilityFilter]);

  const activeLoansCount = myLoans.filter((l) => l.status === 'issued').length;
  const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const liveSyncedCount = books.filter((b) => b.source === 'firestore').length;

  const showNotice = (kind: 'ok' | 'err', text: string) => {
    setFeedback({ kind, text });
    window.setTimeout(() => setFeedback(null), 5000);
  };

  const handleBorrow = async (book: LibraryBook) => {
    if (!isSignedIn) {
      onRequestSignIn();
      return;
    }
    setBusyId(book.id);
    try {
      await onBorrowBook(book);
      showNotice(
        'ok',
        book.source === 'firestore'
          ? `Issued "${book.title}" for 14 days.`
          : `Saved "${book.title}" to your reading tracker.`,
      );
      setSelectedBook(null);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Could not issue book.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReturn = async (loan: BookLoan) => {
    setBusyId(loan.id);
    try {
      await onReturnLoan(loan);
      showNotice('ok', `Marked "${loan.bookTitle}" as returned.`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Could not return book.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = sanitizeText(newTitle, 160);
    const author = sanitizeText(newAuthor, 120);
    const isbn = sanitizeIsbn(newIsbn);
    const subject = sanitizeText(newSubject, 80);
    const shelfLocation = sanitizeText(newShelf, 60);
    if (title.length < 2 || author.length < 2 || isbn.length < 3 || subject.length < 2 || !shelfLocation) {
      showNotice('err', 'Please complete title, author, valid ISBN, subject, and shelf location.');
      return;
    }
    setBusyId('add-book');
    try {
      await onAddBook({
        title,
        author,
        isbn,
        classLevel: newClass,
        stream: newStream,
        subject,
        edition: sanitizeText(newEdition, 40) || '2025-26 Edition',
        shelfLocation,
        description: sanitizeText(newDesc, 600),
        totalCopies: Math.max(1, Math.min(500, Math.floor(Number(newCopies) || 1))),
      });
      setNewTitle('');
      setNewAuthor('');
      setNewIsbn('');
      setNewSubject('');
      setNewShelf('');
      setNewDesc('');
      setNewCopies(5);
      showNotice('ok', `Added "${title}" to the live library database.`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to add book.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSyncStarter = async () => {
    setSyncingStarter(true);
    try {
      await onSyncStarterBooks();
      showNotice('ok', 'Synced 10 starter CBSE books to live Firestore inventory.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to sync starter catalog.');
    } finally {
      setSyncingStarter(false);
    }
  };

  const exportLoansCsv = () => {
    const rows = [
      ['Book Title', 'ISBN', 'Class', 'Issued Date', 'Due Date', 'Status', 'Fine (INR)'],
      ...myLoans.map((l) => [
        l.bookTitle,
        l.isbn,
        l.classLevel,
        formatShortDate(l.issuedAt),
        formatShortDate(l.dueDateIso),
        l.status,
        String(l.status === 'returned' ? l.fineAmount : calculateFineInr(l.dueDateIso)),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mayank-tuition-classes-loans.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderLoanStatus = (loan: BookLoan) => {
    if (loan.status === 'returned') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          Returned
        </span>
      );
    }
    const overdueDays = calculateOverdueDays(loan.dueDateIso);
    if (overdueDays > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          Overdue · {overdueDays}d
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
        Issued
      </span>
    );
  };

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-8">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">
            Mayank Tuition Classes · Library Management
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-gray-900">
            CBSE Library Desk
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-2">
            Search Class 6–12 textbooks by rack, ISBN, or stream. Track 14-day issues, due dates, and ₹5/day overdue fines automatically.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Library sections"
          className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 rounded-lg shrink-0 w-fit"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-2 text-xs md:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'catalog'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Catalog
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pdfs'}
            onClick={() => setActiveTab('pdfs')}
            className={`px-3 py-2 text-xs md:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'pdfs'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            PDF Library
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'loans'}
            onClick={() => setActiveTab('loans')}
            className={`px-3 py-2 text-xs md:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'loans'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Loans ({activeLoansCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'drive'}
            onClick={() => setActiveTab('drive')}
            className={`px-3 py-2 text-xs md:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'drive'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Drive
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'admin'}
            onClick={() => setActiveTab('admin')}
            className={`px-3 py-2 text-xs md:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'admin'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Librarian
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm border ${
            feedback.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.kind === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* CATALOG TAB */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          {/* Toolbar */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search
                className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, ISBN, subject, or rack…"
                aria-label="Search library books"
                className="w-full pl-10 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 focus:bg-white"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={effectiveClass}
                aria-label="Filter by class"
                onChange={(e) => {
                  onClearInitialFilters();
                  setClassFilter(e.target.value as BookClassLevel | 'All');
                }}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-800"
              >
                <option value="All">All Classes</option>
                {BOOK_CLASS_LEVELS.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={effectiveStream}
                aria-label="Filter by stream"
                onChange={(e) => {
                  onClearInitialFilters();
                  setStreamFilter(e.target.value as BookStream | 'All');
                }}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-800"
              >
                <option value="All">All Streams</option>
                {BOOK_STREAMS.map((stream) => (
                  <option key={stream} value={stream}>
                    {stream}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={availabilityFilter}
                aria-label="Filter by availability"
                onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'available' | 'out')}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-800"
              >
                <option value="all">All Stock</option>
                <option value="available">Available Now</option>
                <option value="out">Issued Out</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
            <p className="tabular-nums">
              Showing <span className="font-semibold text-gray-900">{filteredBooks.length}</span> of{' '}
              {books.length} titles · {totalCopies} total copies
            </p>
            {(effectiveClass !== 'All' || effectiveStream !== 'All' || searchQuery || availabilityFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  onClearInitialFilters();
                  setClassFilter('All');
                  setStreamFilter('All');
                  setAvailabilityFilter('all');
                  setSearchQuery('');
                }}
                className="text-blue-700 hover:text-blue-800 font-medium cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Book Grid */}
          {filteredBooks.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
              <BookOpen className="w-8 h-8 text-gray-400 mx-auto mb-3" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-gray-900 mb-1">
                No matching books found
              </h2>
              <p className="text-sm text-gray-600">
                Try clearing a class or stream filter, or search by subject name.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredBooks.map((book) => {
                const available = book.availableCopies > 0;
                const saved = bookmarkedIds.has(book.id);
                return (
                  <article
                    key={book.id}
                    className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between hover:border-blue-300 transition-colors"
                  >
                    <div>
                      <p className="text-xs text-gray-500 mb-2">
                        {book.classLevel} · {book.subject} · {book.stream}
                      </p>
                      <h2 className="font-display text-lg font-semibold text-gray-900 leading-snug mb-1">
                        {book.title}
                      </h2>
                      <p className="text-sm text-gray-600 mb-3">
                        {book.author} · {book.edition}
                      </p>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4">
                        {book.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-100 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono-tabular text-gray-500 truncate">
                          {book.shelfLocation}
                        </span>
                        <span
                          className={`font-medium shrink-0 inline-flex items-center gap-1 tabular-nums ${
                            available ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {available ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              {book.availableCopies}/{book.totalCopies} available
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Issued out
                            </>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedBook(book)}
                          className="flex-1 py-2 px-3 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Inspect &amp; Issue
                        </button>
                        <button
                          type="button"
                          aria-label={saved ? 'Remove bookmark' : 'Bookmark book'}
                          onClick={() =>
                            onToggleBookmark({
                              itemType: 'book',
                              itemId: book.id,
                              title: book.title,
                              subtitle: `${book.classLevel} · ${book.author}`,
                            })
                          }
                          className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                            saved
                              ? 'border-blue-700 bg-blue-50 text-blue-700'
                              : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {saved ? (
                            <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Bookmark className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MY LOANS TAB */}
      {activeTab === 'loans' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-gray-600">
              Standard loan duration is <span className="font-semibold text-gray-900">14 days</span>. Overdue fine is calculated at{' '}
              <span className="font-mono-tabular font-semibold text-gray-900">₹5 / day</span>.
            </p>
            {myLoans.length > 0 && (
              <button
                type="button"
                onClick={exportLoansCsv}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer whitespace-nowrap shrink-0 w-fit"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            )}
          </div>

          {!isSignedIn ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center space-y-4">
              <h2 className="font-display text-xl font-semibold text-gray-900">
                Sign in to view your issued books
              </h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                Your borrowed textbooks, due dates, return history, and fine ledger are securely synced to your student account.
              </p>
              <button
                type="button"
                onClick={onRequestSignIn}
                className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          ) : myLoans.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center space-y-3">
              <h2 className="font-display text-xl font-semibold text-gray-900">
                No books currently issued
              </h2>
              <p className="text-sm text-gray-600">
                Browse the catalog to reserve or issue your next CBSE textbook.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 cursor-pointer"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-xs font-medium text-gray-600">
                    <th className="px-5 py-3.5">Book Title</th>
                    <th className="px-4 py-3.5">ISBN</th>
                    <th className="px-4 py-3.5">Issued</th>
                    <th className="px-4 py-3.5">Due Date</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Fine</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {myLoans.map((loan) => {
                    const fine =
                      loan.status === 'returned'
                        ? loan.fineAmount
                        : calculateFineInr(loan.dueDateIso);
                    return (
                      <tr key={loan.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-900">{loan.bookTitle}</p>
                          <p className="text-xs text-gray-500">{loan.classLevel}</p>
                        </td>
                        <td className="px-4 py-4 font-mono-tabular text-xs text-gray-600">
                          {loan.isbn}
                        </td>
                        <td className="px-4 py-4 tabular-nums text-gray-600">
                          {formatShortDate(loan.issuedAt)}
                        </td>
                        <td className="px-4 py-4 tabular-nums text-gray-600">
                          {formatShortDate(loan.dueDateIso)}
                        </td>
                        <td className="px-4 py-4">{renderLoanStatus(loan)}</td>
                        <td className="px-4 py-4 text-right font-mono-tabular text-gray-900">
                          ₹{fine}
                        </td>
                        <td className="px-5 py-4 text-right">
                          {loan.status === 'issued' ? (
                            <button
                              type="button"
                              disabled={busyId === loan.id}
                              onClick={() => handleReturn(loan)}
                              className="px-3 py-1.5 text-xs font-medium text-white bg-gray-900 rounded-md hover:bg-gray-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                            >
                              {busyId === loan.id ? 'Returning…' : 'Return Book'}
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">
                              {formatShortDate(loan.returnedAt)}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* LIBRARIAN DESK (ADMIN) TAB */}
      {activeTab === 'admin' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 border-b border-gray-200 pb-6">
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-gray-900">{books.length}</p>
              <p className="text-sm text-gray-600">Total catalog titles</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-gray-900">{liveSyncedCount}</p>
              <p className="text-sm text-gray-600">Live Firestore books</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-gray-900">{totalCopies}</p>
              <p className="text-sm text-gray-600">Total physical copies</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-gray-900">
                {allLoans.filter((l) => l.status === 'issued').length}
              </p>
              <p className="text-sm text-gray-600">Active student loans</p>
            </div>
          </div>

          {!isAdmin ? (
            <div className="bg-white border border-gray-200 rounded-xl p-8 space-y-3">
              <h2 className="font-display text-xl font-semibold text-gray-900">
                Librarian access restricted
              </h2>
              <p className="text-sm text-gray-600 max-w-xl leading-relaxed">
                Adding new titles, deleting inventory, and viewing every student’s loan ledger is reserved for the Mayank Tuition Classes librarian account.
              </p>
              {!isSignedIn && (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="mt-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
                >
                  Sign In
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Add Book Form */}
              <form
                onSubmit={handleCreateBook}
                className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
                  <h2 className="font-display text-xl font-semibold text-gray-900">
                    Add Library Book
                  </h2>
                  <button
                    type="button"
                    disabled={syncingStarter}
                    onClick={handleSyncStarter}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingStarter ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>Sync 10 Starter</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Book Title</label>
                  <input
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Concepts of Physics Vol 1"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Author</label>
                    <input
                      required
                      value={newAuthor}
                      onChange={(e) => setNewAuthor(e.target.value)}
                      placeholder="H.C. Verma"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">ISBN / Code</label>
                    <input
                      required
                      value={newIsbn}
                      onChange={(e) => setNewIsbn(e.target.value)}
                      placeholder="978-81-7709-187-8"
                      className="w-full px-3 py-2 text-sm font-mono-tabular border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Class Level</label>
                    <select
                      value={newClass}
                      onChange={(e) => setNewClass(e.target.value as BookClassLevel)}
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
                      value={newStream}
                      onChange={(e) => setNewStream(e.target.value as BookStream)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
                    >
                      {BOOK_STREAMS.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Subject</label>
                    <input
                      required
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value)}
                      placeholder="Physics"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Total Copies</label>
                    <input
                      required
                      type="number"
                      min={1}
                      max={500}
                      value={newCopies}
                      onChange={(e) => setNewCopies(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-mono-tabular border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Shelf / Rack</label>
                    <input
                      required
                      value={newShelf}
                      onChange={(e) => setNewShelf(e.target.value)}
                      placeholder="Rack E1 · Science"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Edition</label>
                    <input
                      value={newEdition}
                      onChange={(e) => setNewEdition(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Short Description</label>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Key chapters and exam focus…"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busyId === 'add-book'}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{busyId === 'add-book' ? 'Saving…' : 'Add Book to Database'}</span>
                </button>
              </form>

              {/* Live Inventory & All Loans */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100">
                    <h3 className="font-display text-lg font-semibold text-gray-900">
                      Live Firestore Inventory ({liveSyncedCount})
                    </h3>
                  </div>
                  {liveSyncedCount === 0 ? (
                    <p className="p-6 text-sm text-gray-600">
                      No books synced to Firestore yet. Click “Sync 10 Starter” on the left or add a new book to enable atomic student checkouts.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100 max-h-[340px] overflow-y-auto">
                      {books
                        .filter((b) => b.source === 'firestore')
                        .map((b) => (
                          <div
                            key={b.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                          >
                            <div className="min-w-0">
                              <p className="font-medium text-gray-900 truncate">{b.title}</p>
                              <p className="text-xs text-gray-500">
                                {b.classLevel} · {b.isbn} · {b.availableCopies}/{b.totalCopies} available
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`Delete ${b.title}`}
                              onClick={() => onDeleteBook(b.id)}
                              className="p-2 text-gray-400 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100">
                    <h3 className="font-display text-lg font-semibold text-gray-900">
                      All Student Loans ({allLoans.length})
                    </h3>
                  </div>
                  {allLoans.length === 0 ? (
                    <p className="p-6 text-sm text-gray-600">No loan records logged yet.</p>
                  ) : (
                    <div className="divide-y divide-gray-100 max-h-[320px] overflow-y-auto">
                      {allLoans.map((loan) => (
                        <div
                          key={loan.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {loan.bookTitle}
                            </p>
                            <p className="text-xs text-gray-500">
                              {loan.studentName} · Due {formatShortDate(loan.dueDateIso)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {renderLoanStatus(loan)}
                            {loan.status === 'issued' && (
                              <button
                                type="button"
                                onClick={() => handleReturn(loan)}
                                className="px-2.5 py-1 text-xs font-medium text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer"
                              >
                                Mark Returned
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PDF LIBRARY TAB */}
      {activeTab === 'pdfs' && (
        <StudyPdfSection
          materials={studyMaterials}
          isSignedIn={isSignedIn}
          isEmailVerified={isEmailVerified}
          userEmail={userEmail}
          isAdmin={isAdmin}
          driveAccessToken={driveAccessToken}
          isSigningInDrive={isSigningInDrive}
          onRequestGoogleSignIn={onConnectDrive}
          onEmailPasswordSignIn={onEmailPasswordSignIn}
          onAddMaterial={onAddMaterial}
          onDeleteMaterial={onDeleteMaterial}
          onDriveTokenExpired={onDriveTokenExpired}
        />
      )}

      {/* GOOGLE DRIVE TAB */}
      {activeTab === 'drive' && (
        <DriveNotesSection
          accessToken={driveAccessToken}
          isSigningIn={isSigningInDrive}
          onConnectDrive={onConnectDrive}
          onTokenExpired={onDriveTokenExpired}
        />
      )}

      {/* Book Detail Modal */}
      {selectedBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-modal-title"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="bg-white border border-gray-200 rounded-xl max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 md:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">
                  {selectedBook.classLevel} · {selectedBook.stream} · {selectedBook.subject}
                </p>
                <h2
                  id="book-modal-title"
                  className="font-display text-2xl font-semibold text-gray-900 leading-tight"
                >
                  {selectedBook.title}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedBook.author} · {selectedBook.edition}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close book details"
                onClick={() => setSelectedBook(null)}
                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-100 text-sm">
              <div>
                <p className="text-xs text-gray-500">ISBN</p>
                <p className="font-mono-tabular font-medium text-gray-900 text-xs mt-0.5">
                  {selectedBook.isbn}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Shelf</p>
                <p className="font-medium text-gray-900 text-xs mt-0.5">
                  {selectedBook.shelfLocation}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Availability</p>
                <p className="font-mono-tabular font-medium text-gray-900 text-xs mt-0.5">
                  {selectedBook.availableCopies} / {selectedBook.totalCopies} copies
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-700 leading-relaxed">
              {selectedBook.description}
            </p>

            {selectedBook.chapters && selectedBook.chapters.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">
                  Included Chapters
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-gray-600">
                  {selectedBook.chapters.map((ch) => (
                    <li key={ch} className="truncate">
                      · {ch}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedBook.keyTakeaways && selectedBook.keyTakeaways.length > 0 && (
              <div className="bg-blue-50/70 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-blue-900 mb-1.5">
                  Quick Revision Highlights
                </h3>
                <ul className="space-y-1 text-xs text-blue-950">
                  {selectedBook.keyTakeaways.map((tip) => (
                    <li key={tip}>— {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedBook(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={selectedBook.availableCopies <= 0 || busyId === selectedBook.id}
                onClick={() => handleBorrow(selectedBook)}
                className="px-5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
              >
                {busyId === selectedBook.id
                  ? 'Processing…'
                  : selectedBook.availableCopies <= 0
                    ? 'Currently Issued Out'
                    : isSignedIn
                      ? selectedBook.source === 'firestore'
                        ? 'Issue for 14 Days'
                        : 'Save to Reading Tracker'
                      : 'Sign In to Issue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
