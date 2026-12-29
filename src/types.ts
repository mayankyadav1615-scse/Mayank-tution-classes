export type NavSection =
  | 'overview'
  | 'books'
  | 'library'
  | 'curriculum'
  | 'careers'
  | 'mocks'
  | 'admissions'
  | 'classes'
  | 'desk'
  | 'admin'
  | 'login'
  | 'privacy';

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

export type EnrollmentStatus = 'pending' | 'active' | 'suspended';
export type AccountStatus = 'active' | 'suspended';

export interface StudentProfile {
  uid: string;
  studentId: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  studentClass: ClassLevel;
  stream: UserStream;
  targetExam: string;
  parentName: string;
  admissionDate: string;
  enrollmentStatus: EnrollmentStatus;
  accountStatus: AccountStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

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

export type StudyMaterialType =
  | 'NCERT PDF'
  | 'Notes'
  | 'Question Paper'
  | 'Formula Sheet'
  | 'Sample Paper';

export interface StudyMaterial {
  id: string;
  title: string;
  classLevel: BookClassLevel;
  stream: BookStream;
  subject: string;
  materialType: StudyMaterialType;
  fileUrl: string;
  sourceLabel: string;
  description: string;
  ownerId?: string;
  source: 'firestore' | 'ncert';
  createdAt?: Date | null;
}

export type FeeCycle = 'Monthly' | 'Quarterly' | 'Annual' | 'One-time';

export interface Course {
  id: string;
  title: string;
  classLevel: string;
  stream: string;
  feeAmount: number;
  feeCycle: FeeCycle;
  description: string;
  active: boolean;
  createdAt?: Date | null;
}

export type AdmissionStatus = 'pending' | 'approved' | 'rejected';

export interface AdmissionApplication {
  id: string;
  applicationId: string;
  userId: string;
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
  status: AdmissionStatus;
  adminRemarks: string;
  createdAt?: Date | null;
}

export type InvoiceStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

export interface FeeInvoice {
  id: string;
  userId: string;
  studentName: string;
  courseTitle: string;
  label: string;
  amount: number;
  dueDateIso: string;
  status: InvoiceStatus;
  razorpayOrderId?: string;
  paymentRef?: string;
  paidAt?: Date | null;
  createdAt?: Date | null;
}

export interface OnlineClassItem {
  id: string;
  title: string;
  classLevel: string;
  subject: string;
  courseId: string;
  teacherName: string;
  scheduledAt: string;
  durationMinutes: number;
  announcement: string;
  recordingAvailable: boolean;
  createdAt?: Date | null;
}

export interface ProtectedClassLink {
  classId: string;
  meetUrl: string;
  recordingUrl: string;
}

export type NotificationCategory =
  | 'admission'
  | 'fee'
  | 'material'
  | 'class'
  | 'announcement';

export interface AppNotification {
  id: string;
  userId: string;
  audience: 'all' | 'user';
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt?: Date | null;
}

export interface ApplicationSettings {
  centreName: string;
  contactPhone: string;
  whatsappNumber: string;
  contactEmail: string;
  address: string;
  instagramHandle: string;
  academicSession: string;
  admissionsOpen: boolean;
  razorpayMode: 'test' | 'live';
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt?: Date | null;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  createdAt?: Date | null;
}
