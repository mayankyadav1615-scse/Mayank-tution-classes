import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import type { ApplicationSettings } from '../types';

interface WhatsAppWidgetProps {
  settings: ApplicationSettings;
}

export function WhatsAppWidget({ settings }: WhatsAppWidgetProps) {
  const [open, setOpen] = useState(false);
  const digits = settings.whatsappNumber.replace(/\D/g, '').slice(-10);
  if (!digits) return null;

  const buildUrl = (message: string) =>
    `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-72 space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-semibold text-gray-900">
              {settings.centreName} Support
            </p>
            <button
              type="button"
              aria-label="Close WhatsApp shortcuts"
              onClick={() => setOpen(false)}
              className="p-1 text-gray-400 hover:text-gray-700 rounded cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs text-gray-600">
            Chat directly on WhatsApp (+91 {digits}) for admissions, fees, or study help.
          </p>
          <div className="space-y-2">
            <a
              href={buildUrl(`Hello ${settings.centreName}, I want to enquire about Class 6-12 admissions.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center px-3 py-2 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
            >
              Admission Enquiry
            </a>
            <a
              href={buildUrl(`Hello ${settings.centreName}, I need student support regarding classes/fees/books.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center px-3 py-2 text-xs font-medium text-gray-800 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Contact Student Support
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label="Open WhatsApp contact menu"
        onClick={() => setOpen((prev) => !prev)}
        className="w-12 h-12 rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        {open ? <X className="w-5 h-5" aria-hidden="true" /> : <MessageCircle className="w-5 h-5" aria-hidden="true" />}
      </button>
    </div>
  );
}
