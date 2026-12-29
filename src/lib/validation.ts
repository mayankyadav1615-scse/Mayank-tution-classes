import type { BookClassLevel, BookStream, ClassLevel, UserStream } from '../types';

export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const ISBN_PATTERN = /^[a-zA-Z0-9\-]+$/;

export const CLASS_LEVELS: ClassLevel[] = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
];

export const BOOK_CLASS_LEVELS: BookClassLevel[] = [...CLASS_LEVELS, 'All Classes'];

export const USER_STREAMS: UserStream[] = [
  'Foundation (6-8)',
  'Secondary (9-10)',
  'Science (PCM)',
  'Science (PCB)',
  'Commerce',
  'Humanities',
];

export const BOOK_STREAMS: BookStream[] = [
  'Middle (6-8)',
  'Secondary (9-10)',
  'Science (PCM)',
  'Science (PCB)',
  'Commerce',
  'Humanities',
  'Competitive',
];

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').replace(/-+/g, '-').slice(0, 120);
  return cleaned || 'item';
}

export function sanitizeIsbn(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9\-]/g, '').slice(0, 40);
}

export function sanitizePhone(raw: string): string {
  return raw.replace(/[^\d+\-\s]/g, '').trim().slice(0, 20);
}

export function generateStudentId(uid: string): string {
  const year = new Date().getFullYear();
  const hash = uid
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6)
    .padEnd(6, '0');
  return `MTC-${year}-${hash}`;
}

export function calculateOverdueDays(dueDateIso: string, referenceDate = new Date()): number {
  const due = new Date(dueDateIso);
  if (Number.isNaN(due.getTime())) return 0;
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime();
  const startOfRef = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate()).getTime();
  const diffDays = Math.floor((startOfRef - startOfDue) / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

export function calculateFineInr(dueDateIso: string, referenceDate = new Date()): number {
  return calculateOverdueDays(dueDateIso, referenceDate) * 5;
}

export function formatShortDate(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
