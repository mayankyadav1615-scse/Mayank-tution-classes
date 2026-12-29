import { StudyPdfSection } from './StudyPdfSection';
import type {
  BookClassLevel,
  BookStream,
  StudyMaterial,
  StudyMaterialType,
} from '../types';

interface BooksSectionProps {
  studyMaterials: StudyMaterial[];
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

export function BooksSection({
  studyMaterials,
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
}: BooksSectionProps) {
  return (
    <section
      aria-labelledby="books-page-heading"
      className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-12"
    >
      <header className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-blue-700 mb-2">
          Classes 6 to 12 · All Streams &amp; Subjects
        </p>
        <h1
          id="books-page-heading"
          className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-gray-900"
        >
          CBSE &amp; NCERT Books
        </h1>
        <p className="text-sm md:text-base text-gray-600 mt-2 max-w-2xl leading-relaxed">
          Browse and download official NCERT textbooks, Exemplar problem books, and CBSE Board Sample Papers across Middle (6–8), Secondary (9–10), Science, Commerce, and Humanities — plus notes uploaded by Mayank Tuition Classes.
        </p>
      </header>

      <StudyPdfSection
        materials={studyMaterials}
        isSignedIn={isSignedIn}
        isEmailVerified={isEmailVerified}
        userEmail={userEmail}
        isAdmin={isAdmin}
        driveAccessToken={driveAccessToken}
        isSigningInDrive={isSigningInDrive}
        onRequestGoogleSignIn={onRequestGoogleSignIn}
        onEmailPasswordSignIn={onEmailPasswordSignIn}
        onAddMaterial={onAddMaterial}
        onDeleteMaterial={onDeleteMaterial}
        onDriveTokenExpired={onDriveTokenExpired}
      />
    </section>
  );
}
