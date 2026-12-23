import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ErrorBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, onDismiss }) => {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="fixed top-2 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-1.5rem)] max-w-xl rounded-2xl bg-rose-600 text-white shadow-lg px-4 py-2.5 flex items-center gap-3 text-sm no-print"
    >
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span className="flex-1 truncate font-medium">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss error"
        className="p-1 rounded-lg hover:bg-rose-500 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
