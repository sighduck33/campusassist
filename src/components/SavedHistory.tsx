import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import type { SavedInquiry } from '../types/campus';

interface SavedHistoryProps {
  items: SavedInquiry[];
  onReopen: (inquiry: SavedInquiry) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onStartNew: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getStatusLabel(status: SavedInquiry['result']['status']): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'emergency':
      return { label: 'Priority alert', className: 'text-red-700 font-medium' };
    case 'ambiguous':
      return { label: 'Multi-department', className: 'text-amber-800 font-medium' };
    case 'unsupported':
      return { label: 'No direct match', className: 'text-slate-500' };
    default:
      return { label: 'Matched', className: 'text-emerald-800 font-medium' };
  }
}

export function SavedHistory({
  items,
  onReopen,
  onDelete,
  onClearAll,
  onStartNew,
}: SavedHistoryProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Saved guidance
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Recent problem triage results and checklist progress stored locally in this
            browser.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <>
                <span className="text-xs text-slate-600">Clear all saved items?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 whitespace-nowrap"
                >
                  Confirm clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>Clear history</span>
              </button>
            )}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900">No saved guidance yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            When you submit an issue in the Problem Finder, the recommended department
            and your checklist progress will appear here so you can return to them later.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onStartNew}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap"
            >
              <span>Submit your first issue</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {items.map((item) => {
            const { result } = item;
            const statusMeta = getStatusLabel(result.status);
            const activeCandidate =
              [result.primaryMatch, ...result.alternatives]
                .filter(Boolean)
                .find((c) => c?.playbook.id === item.activePlaybookId) ??
              result.primaryMatch;

            const deptName = activeCandidate
              ? activeCandidate.department.name
              : result.status === 'emergency'
                ? 'No department assigned'
                : result.fallbackDepartment.name;

            const totalSteps = activeCandidate
              ? activeCandidate.playbook.nextSteps.length
              : 0;
            const doneSteps = activeCandidate
              ? activeCandidate.playbook.nextSteps.filter((s) =>
                  item.completedStepIds.includes(s.id)
                ).length
              : 0;

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className={statusMeta.className}>{statusMeta.label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">{deptName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDate(item.createdAt)}</span>
                    {totalSteps > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {doneSteps}/{totalSteps} steps
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-slate-900 line-clamp-2 leading-snug">
                    {result.query}
                  </p>
                  <p className="text-xs font-mono text-slate-400 tabular-nums">
                    {result.id}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onReopen(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap"
                  >
                    <span>Open</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete saved inquiry ${result.id}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
