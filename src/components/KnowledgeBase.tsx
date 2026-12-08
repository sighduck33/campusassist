import { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { CATEGORY_OPTIONS, FAQ_ITEMS, getDepartmentById } from '../lib/campusData';
import type { IssueCategoryId, VerificationStatus } from '../types/campus';

interface KnowledgeBaseProps {
  initialCategory?: IssueCategoryId;
  onOpenDepartment: (departmentId: string) => void;
  onTryPromptInFinder: (prompt: string) => void;
}

export function KnowledgeBase({
  initialCategory = 'auto',
  onOpenDepartment,
  onTryPromptInFinder,
}: KnowledgeBaseProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategoryId>(initialCategory);
  const [typeFilter, setTypeFilter] = useState<'all' | 'FAQ' | 'Procedure'>('all');
  const [verificationFilter, setVerificationFilter] = useState<'all' | VerificationStatus>(
    'all'
  );
  const [expandedId, setExpandedId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (categoryFilter !== 'auto' && item.category !== categoryFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (verificationFilter !== 'all' && item.verificationStatus !== verificationFilter) {
        return false;
      }
      if (!term) return true;
      const haystack = [
        item.question,
        item.answer,
        item.categoryLabel,
        ...(item.steps ?? []),
        ...(item.documents ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [searchTerm, categoryFilter, typeFilter, verificationFilter]);

  const hasActiveFilters =
    searchTerm.trim().length > 0 ||
    categoryFilter !== 'auto' ||
    typeFilter !== 'all' ||
    verificationFilter !== 'all';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Campus knowledge base
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Structured FAQs and standard procedures stored in local JSON. Easily
            extendable for any college.
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
          {filteredFaqs.length} of {FAQ_ITEMS.length} entries
        </p>
      </div>

      {/* Filters toolbar */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-6">
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search FAQs and procedures (e.g., 2FA, transcript, leak, paywall)..."
              aria-label="Search knowledge base"
              className="w-full h-10 rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as IssueCategoryId)}
            aria-label="Filter by category"
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 md:col-span-3"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.id === 'auto' ? 'All categories' : opt.label}
              </option>
            ))}
          </select>

          <select
            value={verificationFilter}
            onChange={(e) =>
              setVerificationFilter(e.target.value as 'all' | VerificationStatus)
            }
            aria-label="Filter by verification label"
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 md:col-span-3"
          >
            <option value="all">All information labels</option>
            <option value="verified_general">General guidance only</option>
            <option value="sample_placeholder">Illustrative sample only</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'FAQ', 'Procedure'] as const).map((kind) => {
              const active = typeFilter === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setTypeFilter(kind)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {kind === 'all' ? 'All types' : `${kind}s`}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('auto');
                setTypeFilter('all');
                setVerificationFilter('all');
              }}
              className="text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {filteredFaqs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900">
            No matching knowledge base entries
          </p>
          <p className="text-xs text-slate-500">
            Try different keywords or clear your active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setCategoryFilter('auto');
              setTypeFilter('all');
              setVerificationFilter('all');
            }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Show all entries
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {filteredFaqs.map((item) => {
            const isOpen = expandedId === item.id;
            const dept = getDepartmentById(item.departmentId);
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-5 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{item.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.verificationStatus === 'verified_general'
                            ? 'text-emerald-800 font-medium'
                            : 'text-amber-800 font-medium'
                        }
                      >
                        {item.verificationStatus === 'verified_general'
                          ? 'General guidance'
                          : 'Illustrative sample'}
                      </span>
                    </div>
                    <h2 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                      {item.question}
                    </h2>
                  </div>
                  {isOpen ? (
                    <ChevronUp
                      className="h-5 w-5 text-slate-400 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronDown
                      className="h-5 w-5 text-slate-400 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 space-y-4 text-sm text-slate-600 leading-relaxed">
                    <p className="max-w-3xl">{item.answer}</p>

                    {item.steps && item.steps.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold text-slate-900 mb-2">
                          Step-by-step procedure
                        </h3>
                        <ol className="space-y-1.5 list-decimal pl-5 text-sm text-slate-700">
                          {item.steps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {item.documents && item.documents.length > 0 && (
                      <p className="text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">
                          Helpful details/documents:{' '}
                        </span>
                        {item.documents.join(' · ')}
                      </p>
                    )}

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-500">{item.sourceNote}</p>
                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        {dept && (
                          <button
                            type="button"
                            onClick={() => onOpenDepartment(dept.id)}
                            className="text-xs font-medium text-slate-700 hover:text-slate-900 hover:underline whitespace-nowrap"
                          >
                            View {dept.shortName}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onTryPromptInFinder(item.samplePrompt)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap"
                        >
                          <span>Run in Problem Finder</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
