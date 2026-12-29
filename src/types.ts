export type NavSection = 'overview' | 'library' | 'curriculum' | 'careers' | 'mocks' | 'desk';

export type ClassLevel =
  | 'Class 6'
  | 'Class 7'
  | 'Class 8'
  | 'Class 9'
  | 'Class 10'
  | 'Class 11'
  | 'Class 12';

export type BookClassLevel = ClassLevel | 'All Classes';

export type UserStream =
  | 'Foundation (6-8)'
  | 'Secondary (9-10)'
  | 'Science (PCM)'
  | 'Science (PCB)'
  | 'Commerce'
  | 'Humanities';

export type BookStream =
  | 'Middle (6-8)'
  | 'Secondary (9-10)'
  | 'Science (PCM)'
  | 'Science (PCB)'
  | 'Commerce'
  | 'Humanities'
  | 'Competitive';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  studentClass: ClassLevel;
  stream: UserStream;
  targetExam: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LibraryBook {
  id: string;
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
  availableCopies: number;
  ownerId?: string;
  source: 'firestore' | 'catalog';
  chapters?: string[];
  keyTakeaways?: string[];
}

export interface BookLoan {
  id: string;
  userId: string;
  studentName: string;
  bookId: string;
  bookTitle: string;
  isbn: string;
  classLevel: string;
  issuedAt: Date | null;
  dueDateIso: string;
  returnedAt: Date | null;
  status: 'issued' | 'returned';
  fineAmount: number;
}

export interface BookmarkItem {
  id: string;
  userId: string;
  itemType: 'book' | 'chapter' | 'career';
  itemId: string;
  title: string;
  subtitle: string;
  notes: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface MockAttemptRecord {
  id: string;
  userId: string;
  examId: string;
  examName: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  score: number;
  maxScore: number;
  accuracyPercent: number;
  timeTakenSeconds: number;
  createdAt: Date | null;
}

export interface CurriculumChapter {
  id: string;
  number: number;
  title: string;
  unit: string;
  keyTopics: string[];
  formulaOrFact: string;
}

export interface CurriculumSubject {
  id: string;
  name: string;
  classLevel: ClassLevel;
  stream: UserStream;
  textbook: string;
  overview: string;
  chapters: CurriculumChapter[];
}

export interface CareerPath {
  id: string;
  title: string;
  stream: 'Science (PCM)' | 'Science (PCB)' | 'Commerce' | 'Humanities' | 'Defence & Vocational';
  summary: string;
  foundationSteps: string;
  class11To12Combo: string;
  entranceExams: string[];
  topDegrees: string[];
  topInstitutes: string[];
  careerProgression: string[];
  entrySalaryRange: string;
  skillsRequired: string[];
  relatedExamId: string;
}

export interface MockQuestion {
  id: string;
  subject: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: 'Foundation' | 'Moderate' | 'Advanced';
}

export interface MockExamDefinition {
  id: string;
  name: string;
  shortName: string;
  streamLabel: string;
  description: string;
  durationMinutes: number;
  positiveMarks: number;
  negativeMarks: number;
  subjects: string[];
  questions: MockQuestion[];
}
