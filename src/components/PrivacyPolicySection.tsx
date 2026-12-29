import type { ApplicationSettings } from '../types';

interface PrivacyPolicySectionProps {
  settings: ApplicationSettings;
}

export function PrivacyPolicySection({ settings }: PrivacyPolicySectionProps) {
  return (
    <article className="max-w-[820px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-6 text-gray-700 leading-relaxed">
      <header className="border-b border-gray-200 pb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-blue-700 mb-2">
          Privacy &amp; Data Protection
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-gray-900">
          Privacy Policy
        </h1>
        <p className="text-sm text-gray-500 mt-2">
          Last updated: December 29, 2026 · {settings.centreName}
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-gray-900">1. Information We Collect</h2>
        <p className="text-sm">
          When you register, apply for admission, or use library and mock-test features, we collect only the details needed for academic management: full name, email address, mobile number, parent/guardian name, class, stream, admission date, library loan records, saved study bookmarks, and mock test attempts.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-gray-900">2. Payment &amp; Security Standards</h2>
        <p className="text-sm">
          {settings.centreName} never stores debit/credit card numbers, CVVs, banking passwords, or UPI PINs. Online fee orders and payment signature checks are processed strictly server-side through Razorpay. Passwords are handled exclusively by Firebase Authentication and are never stored in plain text.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-gray-900">3. Access Control &amp; Google Drive</h2>
        <p className="text-sm">
          Student profiles, admission applications, invoices, payments, and private meeting links are isolated using role-based access rules so students can only view their own records. When a teacher connects Google Drive, OAuth access tokens remain strictly in browser memory and are cleared on sign-out.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-gray-900">4. Data Deletion Requests</h2>
        <p className="text-sm">
          You may request correction or deletion of your student account and personal records at any time by contacting{' '}
          <a href={`mailto:${settings.contactEmail}`} className="text-blue-700 hover:underline">
            {settings.contactEmail}
          </a>{' '}
          or calling{' '}
          <a href={`tel:${settings.contactPhone}`} className="text-blue-700 hover:underline">
            {settings.contactPhone}
          </a>.
        </p>
      </section>
    </article>
  );
}
