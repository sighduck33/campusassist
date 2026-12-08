export function SkeletonResult() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Analyzing your campus issue"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6 animate-pulse"
    >
      <div className="space-y-2.5">
        <div className="h-3.5 w-40 bg-slate-200 rounded" />
        <div className="h-7 w-72 max-w-full bg-slate-200 rounded" />
        <div className="h-4 w-full max-w-xl bg-slate-100 rounded" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
        <div className="h-12 bg-slate-100 rounded" />
        <div className="h-12 bg-slate-100 rounded" />
        <div className="h-12 bg-slate-100 rounded" />
      </div>

      <div className="space-y-3 pt-4 border-t border-slate-100">
        <div className="h-4 w-36 bg-slate-200 rounded" />
        <div className="h-11 w-full bg-slate-100 rounded" />
        <div className="h-11 w-full bg-slate-100 rounded" />
        <div className="h-11 w-full bg-slate-100 rounded" />
      </div>
    </div>
  );
}
