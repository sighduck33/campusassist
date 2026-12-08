import type { FormEvent } from 'react';
import { AlertCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { CATEGORY_OPTIONS, EXAMPLE_PROMPTS } from '../lib/campusData';
import type { IssueCategoryId, UrgencyLevel } from '../types/campus';

interface ProblemFormProps {
  query: string;
  selectedCategory: IssueCategoryId;
  urgency: UrgencyLevel;
  validationError: string | null;
  isLoading: boolean;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: IssueCategoryId) => void;
  onUrgencyChange: (value: UrgencyLevel) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
  onUseExample: (text: string) => void;
}

const MAX_CHARS = 1200;

const URGENCY_OPTIONS: Array<{ id: UrgencyLevel; label: string }> = [
  { id: 'standard', label: 'Standard' },
  { id: 'time_sensitive', label: 'Time-sensitive' },
  { id: 'urgent', label: 'Urgent' },
];

export function ProblemForm({
  query,
  selectedCategory,
  urgency,
  validationError,
  isLoading,
  onQueryChange,
  onCategoryChange,
  onUrgencyChange,
  onSubmit,
  onReset,
  onUseExample,
}: ProblemFormProps) {
  const charCount = query.length;
  const nearLimit = charCount > MAX_CHARS * 0.85;
  const overLimit = charCount > MAX_CHARS;

  return (
    <section
      aria-labelledby="problem-form-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="mb-5">
        <h1
          id="problem-form-heading"
          className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900"
        >
          Describe your campus issue
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
          Explain what happened, which portal or building is involved, and any upcoming
          deadlines. Our rule-based classifier matches your description to the best
          department and explains why.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div>
          <div className="flex items-baseline justify-between gap-4 mb-1.5">
            <label
              htmlFor="problem-description"
              className="block text-sm font-medium text-slate-800"
            >
              Problem description <span className="text-red-600">*</span>
            </label>
            <span
              className={`text-xs font-mono tabular-nums ${
                overLimit
                  ? 'text-red-700 font-medium'
                  : nearLimit
                    ? 'text-amber-700'
                    : 'text-slate-400'
              }`}
              aria-live="polite"
            >
              {charCount}/{MAX_CHARS}
            </span>
          </div>

          <textarea
            id="problem-description"
            name="problem-description"
            rows={4}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Example: My scholarship has not disbursed yet and a financial hold is blocking my registration for next term."
            aria-invalid={Boolean(validationError)}
            aria-describedby={
              validationError ? 'problem-error problem-hint' : 'problem-hint'
            }
            disabled={isLoading}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 bg-white transition-colors resize-y min-h-[112px] ${
              validationError
                ? 'border-red-400 focus:border-red-600'
                : 'border-slate-300 focus:border-blue-600'
            } disabled:bg-slate-50 disabled:text-slate-500`}
          />

          {validationError && (
            <p
              id="problem-error"
              role="alert"
              className="mt-2 flex items-start gap-1.5 text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{validationError}</span>
            </p>
          )}

          <p id="problem-hint" className="mt-2 text-xs text-slate-500">
            Do not enter passwords, payment card numbers, government IDs, or private
            medical diagnoses.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="issue-category"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Category hint <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <select
              id="issue-category"
              name="issue-category"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value as IssueCategoryId)}
              disabled={isLoading}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 disabled:bg-slate-50"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend className="block text-sm font-medium text-slate-800 mb-1.5">
              Urgency level
            </legend>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg h-10">
              {URGENCY_OPTIONS.map((opt) => {
                const active = urgency === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUrgencyChange(opt.id)}
                    disabled={isLoading}
                    aria-pressed={active}
                    className={`rounded-md text-xs font-medium transition-colors whitespace-nowrap px-2 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 active:bg-blue-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isLoading ? 'Analyzing issue...' : 'Find department'}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            {(query.length > 0 || selectedCategory !== 'auto' || urgency !== 'standard') && (
              <button
                type="button"
                onClick={onReset}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-200">
        <p className="text-xs font-medium text-slate-500 mb-2.5">
          Try a sample scenario to test clear, ambiguous, and out-of-scope routing:
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_PROMPTS.map((example) => (
            <button
              key={example.id}
              type="button"
              onClick={() => onUseExample(example.text)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-colors whitespace-nowrap"
            >
              <span className="font-medium text-slate-900">{example.label}</span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-500">{example.kind}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
