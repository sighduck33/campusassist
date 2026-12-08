import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  HelpCircle,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import { buildEmailDraft } from '../lib/classifier';
import type {
  ClassificationCandidate,
  ClassificationResult as ClassificationResultType,
  VerificationStatus,
} from '../types/campus';

interface ClassificationResultProps {
  result: ClassificationResultType;
  activePlaybookId: string | null;
  completedStepIds: string[];
  checkedDocuments: string[];
  onSelectPlaybook: (playbookId: string) => void;
  onToggleStep: (stepId: string) => void;
  onToggleDocument: (docName: string) => void;
  onOpenDepartment: (departmentId: string) => void;
  onBrowseKnowledgeBase: (categoryId?: string) => void;
  onOpenAssumptions: () => void;
}

function VerificationText({ status }: { status: VerificationStatus }) {
  if (status === 'verified_general') {
    return (
      <span className="text-xs font-medium text-emerald-800 whitespace-nowrap">
        General guidance
      </span>
    );
  }
  return (
    <span className="text-xs font-medium text-amber-800 whitespace-nowrap">
      Illustrative sample
    </span>
  );
}

export function ClassificationResult({
  result,
  activePlaybookId,
  completedStepIds,
  checkedDocuments,
  onSelectPlaybook,
  onToggleStep,
  onToggleDocument,
  onOpenDepartment,
  onBrowseKnowledgeBase,
  onOpenAssumptions,
}: ClassificationResultProps) {
  const [showEmailDraft, setShowEmailDraft] = useState(false);
  const [copiedField, setCopiedField] = useState<'all' | 'email' | null>(null);

  const allCandidates: ClassificationCandidate[] = useMemo(() => {
    const list: ClassificationCandidate[] = [];
    if (result.primaryMatch) list.push(result.primaryMatch);
    for (const alt of result.alternatives) {
      if (!list.some((item) => item.playbook.id === alt.playbook.id)) {
        list.push(alt);
      }
    }
    return list;
  }, [result]);

  const activeCandidate: ClassificationCandidate | null = useMemo(() => {
    if (allCandidates.length === 0) return null;
    if (activePlaybookId) {
      const found = allCandidates.find((c) => c.playbook.id === activePlaybookId);
      if (found) return found;
    }
    return allCandidates[0];
  }, [allCandidates, activePlaybookId]);

  const activeDepartment = activeCandidate
    ? activeCandidate.department
    : result.fallbackDepartment;

  const activePlaybook = activeCandidate ? activeCandidate.playbook : null;

  const emailDraft = useMemo(
    () => buildEmailDraft(activeDepartment, activePlaybook, result.query, result.urgency),
    [activeDepartment, activePlaybook, result.query, result.urgency]
  );

  const handleCopy = async (text: string, field: 'all' | 'email') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
    }
  };

  const completedInActive = activePlaybook
    ? activePlaybook.nextSteps.filter((s) => completedStepIds.includes(s.id)).length
    : 0;
  const totalStepsInActive = activePlaybook ? activePlaybook.nextSteps.length : 0;

  return (
    <section aria-label="Classification result" className="space-y-4">
      {result.safetyAlert?.triggered && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-5 text-red-950"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="h-5 w-5 text-red-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-red-900">
                Immediate safety or crisis guidance
              </h2>
              <p className="text-sm leading-relaxed text-red-900">
                {result.safetyAlert.message}
              </p>
              <p className="text-xs text-red-800 pt-1">
                US/Canada emergency: <span className="font-mono font-semibold">911</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                US Suicide &amp; Crisis Lifeline:{' '}
                <span className="font-mono font-semibold">988</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                International / EU / India emergency:{' '}
                <span className="font-mono font-semibold">112</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {result.status === 'ambiguous' && allCandidates.length > 1 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="h-5 w-5 text-amber-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-2.5 flex-1 min-w-0">
              <div>
                <h2 className="text-sm font-semibold text-amber-950">
                  Multiple departments may apply
                </h2>
                <p className="mt-1 text-sm text-amber-900 leading-relaxed">
                  {result.summaryReason}
                </p>
              </div>
              <div
                className="flex flex-wrap gap-1.5 pt-1"
                role="tablist"
                aria-label="Compare matched departments"
              >
                {allCandidates.map((candidate, idx) => {
                  const isSelected = activeCandidate?.playbook.id === candidate.playbook.id;
                  return (
                    <button
                      key={candidate.playbook.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => onSelectPlaybook(candidate.playbook.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-amber-300 text-slate-800 hover:bg-amber-100/60'
                      }`}
                    >
                      {idx === 0 ? 'Top match: ' : 'Alternative: '}
                      {candidate.department.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {result.status === 'emergency' && !activeCandidate ? (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-red-700">
                Department classification unavailable
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{result.id}</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              No ordinary department recommendation generated
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {result.summaryReason}
            </p>
          </div>

          {result.suggestions.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                Immediate next steps
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                {result.suggestions.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="border-t border-slate-200 pt-4 text-xs text-slate-500 leading-relaxed">
            Reminder: CampusAssist does not process emergency reports, and phone numbers
            listed elsewhere in the app directory are illustrative demo placeholders.
            Always use official local emergency services or your institution&apos;s
            verified emergency contacts.
          </p>
        </div>
      ) : result.status === 'unsupported' ? (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-start gap-3">
            <HelpCircle
              className="h-5 w-5 text-slate-500 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">No direct department match</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{result.id}</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                We couldn&apos;t confidently match this inquiry
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {result.summaryReason}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">
              How to get a better recommendation
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
              {result.suggestions.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs text-amber-800 font-medium">
                Fallback option · Illustative sample data
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {result.fallbackDepartment.name}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                {result.fallbackDepartment.email} · {result.fallbackDepartment.phone}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenDepartment(result.fallbackDepartment.id)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                View desk details
              </button>
              <button
                type="button"
                onClick={() => onBrowseKnowledgeBase()}
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
              >
                Browse Knowledge Base
              </button>
            </div>
          </div>
        </div>
      ) : (
        activeCandidate &&
        activePlaybook && (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {/* Header & Primary Recommendation */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-semibold ${
                      result.status === 'emergency'
                        ? 'text-red-700'
                        : activeCandidate.confidence === 'High'
                          ? 'text-emerald-800'
                          : activeCandidate.confidence === 'Medium'
                            ? 'text-amber-800'
                            : 'text-slate-700'
                    }`}
                  >
                    {result.status === 'emergency'
                      ? 'Priority routing'
                      : `${activeCandidate.confidence} confidence match`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeDepartment.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{result.id}</span>
                </div>

                <span className="inline-flex items-center gap-1 text-xs text-slate-500 whitespace-nowrap">
                  <BookmarkCheck className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  <span>Saved locally</span>
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                    {activeDepartment.name}
                  </h2>
                  <p className="text-sm font-medium text-slate-700">
                    {activePlaybook.title}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                    {activePlaybook.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDepartment(activeDepartment.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start"
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Full office profile</span>
                </button>
              </div>

              {/* Why recommended */}
              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <h3 className="text-xs font-semibold text-slate-900">
                  Why this department was recommended
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeCandidate.explanation}
                </p>
                {(activeCandidate.matchedPhrases.length > 0 ||
                  activeCandidate.matchedKeywords.length > 0) && (
                  <p className="text-xs text-slate-500">
                    Matched signals:{' '}
                    <span className="font-mono text-slate-700">
                      {[
                        ...activeCandidate.matchedPhrases,
                        ...activeCandidate.matchedKeywords,
                      ]
                        .slice(0, 7)
                        .join(' · ')}
                    </span>
                  </p>
                )}
              </div>

              {/* Alternative departments selector when matched */}
              {result.status !== 'ambiguous' && allCandidates.length > 1 && (
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500">Also check:</span>
                  {allCandidates.map((cand) => {
                    const isCurrent = cand.playbook.id === activeCandidate.playbook.id;
                    return (
                      <button
                        key={cand.playbook.id}
                        type="button"
                        onClick={() => onSelectPlaybook(cand.playbook.id)}
                        className={`underline-offset-2 transition-colors whitespace-nowrap ${
                          isCurrent
                            ? 'font-semibold text-slate-900 underline'
                            : 'text-blue-700 hover:text-blue-900 hover:underline'
                        }`}
                      >
                        {cand.department.shortName}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Department contact strip (Illustrative sample data) */}
            <div className="p-5 sm:p-6 bg-slate-50/60 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Department contact details
                </h3>
                <button
                  type="button"
                  onClick={onOpenAssumptions}
                  className="text-xs font-medium text-amber-800 hover:underline whitespace-nowrap"
                >
                  Illustrative sample — verify with your campus
                </button>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Location</dt>
                  <dd className="mt-0.5 text-slate-800 font-medium">
                    {activeDepartment.location.replace(/^Sample:\s*/i, '')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Office hours</dt>
                  <dd className="mt-0.5 text-slate-800">
                    {activeDepartment.hours.replace(/^Sample:\s*/i, '')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="mt-0.5 text-slate-800 flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-xs truncate">
                      {activeDepartment.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeDepartment.email, 'email')}
                      className="text-slate-400 hover:text-slate-700 shrink-0"
                      aria-label="Copy sample department email"
                    >
                      {copiedField === 'email' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Phone</dt>
                  <dd className="mt-0.5 text-slate-800 font-mono text-xs">
                    {activeDepartment.phone}
                  </dd>
                </div>
              </dl>
              <p className="text-xs text-slate-500">
                {activeDepartment.typicalResponse} · {activePlaybook.typicalTimeline}
              </p>
            </div>

            {/* Actionable Guidance Checklist & Required Documents */}
            <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
              <div className="lg:col-span-2 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Recommended next steps
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {completedInActive}/{totalStepsInActive} completed
                  </span>
                </div>

                <ol className="divide-y divide-slate-100 border-t border-b border-slate-200">
                  {activePlaybook.nextSteps.map((step, index) => {
                    const checked = completedStepIds.includes(step.id);
                    return (
                      <li key={step.id} className="py-3.5">
                        <label className="flex items-start gap-3 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleStep(step.id)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                              <span
                                className={`text-sm font-medium ${
                                  checked
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-900 group-hover:text-blue-800'
                                }`}
                              >
                                {index + 1}. {step.title}
                              </span>
                              <VerificationText status={step.verificationStatus} />
                            </div>
                            <p
                              className={`text-xs leading-relaxed ${
                                checked ? 'text-slate-400' : 'text-slate-600'
                              }`}
                            >
                              {step.detail}
                            </p>
                          </div>
                        </label>
                      </li>
                    );
                  })}
                </ol>

                <p className="text-xs text-slate-500 leading-relaxed">
                  {activePlaybook.verificationNote}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    Documents &amp; details to prepare
                  </h3>
                </div>

                <ul className="divide-y divide-slate-100 border-t border-b border-slate-200">
                  {activePlaybook.requiredDocuments.map((doc) => {
                    const checked = checkedDocuments.includes(doc.name);
                    return (
                      <li key={doc.name} className="py-3">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleDocument(doc.name)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 shrink-0"
                          />
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-xs font-medium text-slate-900">
                              <span className={checked ? 'line-through text-slate-400' : ''}>
                                {doc.name}
                              </span>
                              <span className="mx-1.5 text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <span
                                className={
                                  doc.required ? 'text-slate-700' : 'text-slate-400 font-normal'
                                }
                              >
                                {doc.required ? 'Required' : 'If applicable'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                              {doc.note}
                            </p>
                          </div>
                        </label>
                      </li>
                    );
                  })}
                </ul>

                {completedInActive === totalStepsInActive && totalStepsInActive > 0 && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-800 pt-1">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>All checklist steps marked complete.</span>
                  </p>
                )}
              </div>
            </div>

            {/* Expandable Email Inquiry Draft */}
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowEmailDraft((prev) => !prev)}
                  aria-expanded={showEmailDraft}
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-900 hover:text-blue-700 transition-colors"
                >
                  <Mail className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>Draft inquiry email template</span>
                  {showEmailDraft ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onBrowseKnowledgeBase(activeDepartment.category)}
                  className="text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap"
                >
                  Related FAQs in Knowledge Base
                </button>
              </div>

              {showEmailDraft && (
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 space-y-2 overflow-x-auto">
                    <p>
                      <span className="text-slate-500">To:</span> {emailDraft.to}{' '}
                      <span className="text-amber-800">(sample address)</span>
                    </p>
                    <p>
                      <span className="text-slate-500">Subject:</span> {emailDraft.subject}
                    </p>
                    <pre className="pt-2 border-t border-slate-200 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800">
                      {emailDraft.body}
                    </pre>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-500">
                      Replace bracketed placeholders and use your college&apos;s official
                      email address before sending.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `Subject: ${emailDraft.subject}\n\n${emailDraft.body}`,
                          'all'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      {copiedField === 'all' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          <span>Copied template</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy subject &amp; body</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </section>
  );
}
