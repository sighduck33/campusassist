import { useEffect } from 'react';
import { X } from 'lucide-react';

interface DataAssumptionsModalProps {
  open: boolean;
  onClose: () => void;
}

export function DataAssumptionsModal({ open, onClose }: DataAssumptionsModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assumptions-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/45"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="assumptions-title" className="text-base font-semibold text-slate-900">
            Data sources, labels &amp; assumptions
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 text-sm text-slate-600 leading-relaxed max-h-[75vh] overflow-y-auto">
          <p>
            CampusAssist is a prototype designed to run completely offline with local
            structured JSON datasets. No external APIs or real college records are
            connected in this demo build.
          </p>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            <div className="py-3.5">
              <p className="font-medium text-emerald-800">
                General standard guidance
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Steps reflecting widely accepted higher-education practices (such as
                taking screenshots of error messages, contacting instructors before grade
                changes, or using official health portals instead of plain email).
              </p>
            </div>
            <div className="py-3.5">
              <p className="font-medium text-amber-800">
                Illustrative sample data
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Placeholder details created strictly for demonstration—room numbers,
                office hours, response-time estimates, portal names, phone numbers
                (<span className="font-mono">555-01xx</span>), and emails
                (<span className="font-mono">@campus-demo.example.edu</span>). Replace
                these JSON entries with your institution&apos;s verified directory before
                campus deployment.
              </p>
            </div>
            <div className="py-3.5">
              <p className="font-medium text-slate-900">
                How classification works
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Submitted text is tokenized locally in your browser and scored against
                weighted phrase rules, domain keywords, common campus synonyms, negative
                disambiguation terms, and your optional category hint. No random matching
                is used, and close scores trigger an ambiguous multi-department view.
              </p>
            </div>
            <div className="py-3.5">
              <p className="font-medium text-slate-900">
                Privacy &amp; persistence
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Saved guidance items and checklist progress are stored only in your
                browser&apos;s <span className="font-mono">localStorage</span>. You can
                delete individual items or clear all history at any time.
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Disclaimer: CampusAssist does not provide medical, legal, or emergency
            dispatch services. In any real emergency, contact local emergency services
            immediately.
          </p>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
