import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { CATEGORY_OPTIONS, DEPARTMENTS, FAQ_ITEMS } from '../lib/campusData';
import type { IssueCategoryId } from '../types/campus';

interface DepartmentDirectoryProps {
  selectedDepartmentId: string | null;
  onSelectDepartment: (departmentId: string) => void;
  onStartInquiryForCategory: (category: IssueCategoryId) => void;
  onOpenAssumptions: () => void;
}

export function DepartmentDirectory({
  selectedDepartmentId,
  onSelectDepartment,
  onStartInquiryForCategory,
  onOpenAssumptions,
}: DepartmentDirectoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategoryId>('auto');

  const filteredDepartments = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return DEPARTMENTS.filter((dept) => {
      if (categoryFilter !== 'auto' && dept.category !== categoryFilter) {
        return false;
      }
      if (!term) return true;
      const haystack = [
        dept.name,
        dept.shortName,
        dept.categoryLabel,
        dept.description,
        ...dept.handles,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [searchTerm, categoryFilter]);

  const activeDepartment = useMemo(() => {
    if (selectedDepartmentId) {
      const found = filteredDepartments.find((d) => d.id === selectedDepartmentId);
      if (found) return found;
    }
    return filteredDepartments[0] ?? null;
  }, [filteredDepartments, selectedDepartmentId]);

  const relatedFaqCount = activeDepartment
    ? FAQ_ITEMS.filter((faq) => faq.departmentId === activeDepartment.id).length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Campus department directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse what each office handles and does not handle. All contact details below
            are{' '}
            <button
              type="button"
              onClick={onOpenAssumptions}
              className="font-medium text-amber-800 hover:underline"
            >
              illustrative sample data
            </button>
            .
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
          {filteredDepartments.length} of {DEPARTMENTS.length} offices
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search departments or services (e.g., transcripts, eduroam, lockouts)..."
            aria-label="Search campus departments"
            className="w-full h-10 rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as IssueCategoryId)}
          aria-label="Filter departments by category"
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 md:w-56"
        >
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.id === 'auto' ? 'All categories' : opt.label}
            </option>
          ))}
        </select>
      </div>

      {filteredDepartments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900">
            No departments match &ldquo;{searchTerm}&rdquo;
          </p>
          <p className="text-xs text-slate-500">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setCategoryFilter('auto');
            }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Department list */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
            {filteredDepartments.map((dept) => {
              const isSelected = activeDepartment?.id === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => onSelectDepartment(dept.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors block ${
                    isSelected
                      ? 'bg-blue-50/80'
                      : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        isSelected ? 'text-blue-900' : 'text-slate-900'
                      }`}
                    >
                      {dept.name}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {dept.categoryLabel}
                    {dept.isFallback ? ' · General fallback' : ''}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {dept.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected department detail panel */}
          {activeDepartment && (
            <article className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              <div className="p-5 sm:p-6 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{activeDepartment.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-amber-800">
                    Illustrative sample directory entry
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-slate-900">
                  {activeDepartment.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeDepartment.description}
                </p>
              </div>

              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 mb-2">
                    Typically handles
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-4">
                    {activeDepartment.handles.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-900 mb-2">
                    Usually handled elsewhere
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-4">
                    {activeDepartment.doesNotHandle.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-5 sm:p-6 bg-slate-50/60 space-y-3">
                <h3 className="text-xs font-semibold text-slate-900">
                  Sample contact &amp; hours
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Location</dt>
                    <dd className="mt-0.5 text-slate-800">{activeDepartment.location}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Hours</dt>
                    <dd className="mt-0.5 text-slate-800">{activeDepartment.hours}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Email</dt>
                    <dd className="mt-0.5 font-mono text-xs text-slate-800 break-all">
                      {activeDepartment.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Phone</dt>
                    <dd className="mt-0.5 font-mono text-xs text-slate-800">
                      {activeDepartment.phone}
                    </dd>
                  </div>
                </dl>
                <p className="text-xs text-slate-500 leading-relaxed pt-1">
                  {activeDepartment.typicalResponse}. {activeDepartment.verificationNote}
                </p>
              </div>

              <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500 tabular-nums">
                  {relatedFaqCount} related guide{relatedFaqCount === 1 ? '' : 's'} in
                  Knowledge Base
                </span>
                <button
                  type="button"
                  onClick={() => onStartInquiryForCategory(activeDepartment.category)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
                >
                  <span>Start inquiry in this category</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
