import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavSection } from '../types';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  userDisplayName: string | null;
  onSignIn: () => void;
  authLoading: boolean;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'books', label: 'Books' },
  { id: 'library', label: 'Library' },
  { id: 'classes', label: 'Classes' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'careers', label: 'Careers' },
  { id: 'mocks', label: 'Mock Tests' },
];

export function Navbar({
  activeSection,
  onNavigate,
  userDisplayName,
  onSignIn,
  authLoading,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (id: NavSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="font-display text-lg font-semibold tracking-tight text-gray-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-blue-700 transition-colors"
        >
          Mayank Tuition Classes
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-5"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-blue-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-blue-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden xl:flex items-center shrink-0">
          {userDisplayName ? (
            <button
              type="button"
              onClick={() => handleNavClick('desk')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'desk'
                  ? 'bg-blue-800 text-white'
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              My Desk
            </button>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {authLoading ? 'Loading…' : 'Sign In'}
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-gray-700 hover:bg-gray-100 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-gray-200 px-5 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-3 border-t border-gray-100">
            {userDisplayName ? (
              <button
                type="button"
                onClick={() => handleNavClick('desk')}
                className="w-full py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 cursor-pointer"
              >
                My Desk ({userDisplayName})
              </button>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={() => {
                  setMobileOpen(false);
                  onSignIn();
                }}
                className="w-full py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
