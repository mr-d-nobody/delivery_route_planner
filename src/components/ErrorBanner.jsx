import { AlertTriangle, X } from 'lucide-react';

/**
 * ErrorBanner Component
 * 
 * Displays error messages with a dismissible banner.
 */
export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-danger/10 border border-danger/30 animate-fade-in-up">
      <AlertTriangle size={16} className="text-danger flex-shrink-0" />
      <p className="text-sm text-danger flex-1">{message}</p>
      <button
        onClick={onDismiss}
        className="p-1 rounded-md hover:bg-danger/20 text-danger/70 hover:text-danger transition-colors"
      >
        <X size={14} />
      </button>
    </div>
  );
}
