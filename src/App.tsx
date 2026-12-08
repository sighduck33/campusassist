import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ClassificationResult } from './components/ClassificationResult';
import { DataAssumptionsModal } from './components/DataAssumptionsModal';
import { DepartmentDirectory } from './components/DepartmentDirectory';
import { KnowledgeBase } from './components/KnowledgeBase';
import { ProblemForm } from './components/ProblemForm';
import { SavedHistory } from './components/SavedHistory';
import { type ActiveView, Sidebar } from './components/Sidebar';
import { SkeletonResult } from './components/SkeletonResult';
import { TopBar } from './components/TopBar';
import { DEPARTMENTS, FAQ_ITEMS } from './lib/campusData';
import { classifyProblem, validateProblemInput } from './lib/classifier';
import { loadSavedInquiries, persistSavedInquiries } from './lib/storage';
import type { IssueCategoryId, SavedInquiry, UrgencyLevel } from './types/campus';

const PRIMARY_DEPARTMENTS = DEPARTMENTS.filter((dept) => !dept.isFallback);

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>('finder');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);

  // Problem Finder form state
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<IssueCategoryId>('auto');
  const [urgency, setUrgency] = useState<UrgencyLevel>('standard');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Saved guidance & active inquiry state
  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>(() =>
    loadSavedInquiries()
  );
  const [activeInquiryId, setActiveInquiryId] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  // Cross-view deep links
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | null>(
    PRIMARY_DEPARTMENTS[0]?.id ?? null
  );
  const [kbCategoryKey, setKbCategoryKey] = useState<{
    category: IssueCategoryId;
    nonce: number;
  }>({ category: 'auto', nonce: 0 });

  const timerRef = useRef<number | null>(null);
  const resultAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ok = persistSavedInquiries(savedInquiries);
    if (!ok) {
      setStorageWarning(
        'Browser storage is unavailable. Checklist progress will remain active until you refresh.'
      );
    } else if (storageWarning) {
      setStorageWarning(null);
    }
  }, [savedInquiries, storageWarning]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const activeInquiry =
    savedInquiries.find((item) => item.id === activeInquiryId) ?? null;

  const runClassification = useCallback(
    (text: string, category: IssueCategoryId, level: UrgencyLevel) => {
      const check = validateProblemInput(text);
      if (!check.valid) {
        setValidationError(check.error);
        return;
      }

      setValidationError(null);
      setIsAnalyzing(true);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      timerRef.current = window.setTimeout(() => {
        const result = classifyProblem(text, category, level);
        const newInquiry: SavedInquiry = {
          id: result.id,
          createdAt: result.timestamp,
          result,
          activePlaybookId: result.primaryMatch?.playbook.id ?? null,
          completedStepIds: [],
          checkedDocuments: [],
        };

        setSavedInquiries((prev) => [newInquiry, ...prev]);
        setActiveInquiryId(newInquiry.id);
        setIsAnalyzing(false);

        window.requestAnimationFrame(() => {
          resultAnchorRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        });
      }, 170);
    },
    []
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runClassification(query, selectedCategory, urgency);
  };

  const handleResetForm = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setIsAnalyzing(false);
    setQuery('');
    setSelectedCategory('auto');
    setUrgency('standard');
    setValidationError(null);
    setActiveInquiryId(null);
  };

  const handleUseExample = (exampleText: string) => {
    setQuery(exampleText);
    setSelectedCategory('auto');
    setUrgency('standard');
    setValidationError(null);
    runClassification(exampleText, 'auto', 'standard');
  };

  const handleSelectPlaybook = (playbookId: string) => {
    if (!activeInquiryId) return;
    setSavedInquiries((prev) =>
      prev.map((item) =>
        item.id === activeInquiryId ? { ...item, activePlaybookId: playbookId } : item
      )
    );
  };

  const handleToggleStep = (stepId: string) => {
    if (!activeInquiryId) return;
    setSavedInquiries((prev) =>
      prev.map((item) => {
        if (item.id !== activeInquiryId) return item;
        const exists = item.completedStepIds.includes(stepId);
        return {
          ...item,
          completedStepIds: exists
            ? item.completedStepIds.filter((id) => id !== stepId)
            : [...item.completedStepIds, stepId],
        };
      })
    );
  };

  const handleToggleDocument = (docName: string) => {
    if (!activeInquiryId) return;
    setSavedInquiries((prev) =>
      prev.map((item) => {
        if (item.id !== activeInquiryId) return item;
        const exists = item.checkedDocuments.includes(docName);
        return {
          ...item,
          checkedDocuments: exists
            ? item.checkedDocuments.filter((d) => d !== docName)
            : [...item.checkedDocuments, docName],
        };
      })
    );
  };

  const handleOpenDepartment = (departmentId: string) => {
    setSelectedDepartmentId(departmentId);
    setActiveView('departments');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseKnowledgeBase = (categoryId?: string) => {
    const validCat = (categoryId as IssueCategoryId) || 'auto';
    setKbCategoryKey((prev) => ({ category: validCat, nonce: prev.nonce + 1 }));
    setActiveView('knowledge');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartInquiryForCategory = (category: IssueCategoryId) => {
    setActiveView('finder');
    setSelectedCategory(category);
    setValidationError(null);
    setActiveInquiryId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTryPromptInFinder = (prompt: string) => {
    setActiveView('finder');
    setQuery(prompt);
    setSelectedCategory('auto');
    setUrgency('standard');
    setValidationError(null);
    runClassification(prompt, 'auto', 'standard');
  };

  const handleReopenInquiry = (inquiry: SavedInquiry) => {
    setQuery(inquiry.result.query);
    setSelectedCategory(inquiry.result.selectedCategory);
    setUrgency(inquiry.result.urgency);
    setValidationError(null);
    setActiveInquiryId(inquiry.id);
    setActiveView('finder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteInquiry = (id: string) => {
    setSavedInquiries((prev) => prev.filter((item) => item.id !== id));
    if (activeInquiryId === id) {
      setActiveInquiryId(null);
    }
  };

  const handleClearAllHistory = () => {
    setSavedInquiries([]);
    setActiveInquiryId(null);
  };

  const handleStartNewFromTopBar = () => {
    handleResetForm();
    setActiveView('finder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        savedCount={savedInquiries.length}
        departmentCount={DEPARTMENTS.length}
        faqCount={FAQ_ITEMS.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenAssumptions={() => setAssumptionsOpen(true)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <TopBar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onStartNewInquiry={handleStartNewFromTopBar}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {storageWarning && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
            >
              {storageWarning}
            </div>
          )}

          {activeView === 'finder' && (
            <div className="space-y-6">
              <ProblemForm
                query={query}
                selectedCategory={selectedCategory}
                urgency={urgency}
                validationError={validationError}
                isLoading={isAnalyzing}
                onQueryChange={(val) => {
                  setQuery(val);
                  if (validationError) setValidationError(null);
                }}
                onCategoryChange={setSelectedCategory}
                onUrgencyChange={setUrgency}
                onSubmit={handleSubmit}
                onReset={handleResetForm}
                onUseExample={handleUseExample}
              />

              <div ref={resultAnchorRef} className="scroll-mt-20">
                {isAnalyzing ? (
                  <SkeletonResult />
                ) : activeInquiry ? (
                  <ClassificationResult
                    result={activeInquiry.result}
                    activePlaybookId={activeInquiry.activePlaybookId}
                    completedStepIds={activeInquiry.completedStepIds}
                    checkedDocuments={activeInquiry.checkedDocuments}
                    onSelectPlaybook={handleSelectPlaybook}
                    onToggleStep={handleToggleStep}
                    onToggleDocument={handleToggleDocument}
                    onOpenDepartment={handleOpenDepartment}
                    onBrowseKnowledgeBase={handleBrowseKnowledgeBase}
                    onOpenAssumptions={() => setAssumptionsOpen(true)}
                  />
                ) : (
                  <section
                    aria-labelledby="covered-areas-heading"
                    className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                      <div>
                        <h2
                          id="covered-areas-heading"
                          className="text-base font-semibold text-slate-900"
                        >
                          Supported campus support areas
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Select a category to pre-fill the form, or describe your issue
                          above for automatic routing.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveView('departments')}
                        className="text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap self-start sm:self-auto"
                      >
                        View full directory
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-slate-200 rounded-lg overflow-hidden">
                      {PRIMARY_DEPARTMENTS.map((dept) => (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => setSelectedCategory(dept.category)}
                          className={`text-left p-4 border-r border-b border-slate-200 transition-colors ${
                            selectedCategory === dept.category
                              ? 'bg-blue-50/70'
                              : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-sm font-semibold text-slate-900">
                            {dept.shortName}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {dept.categoryLabel}
                          </p>
                          <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {dept.handles[0]}
                          </p>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          )}

          {activeView === 'departments' && (
            <DepartmentDirectory
              selectedDepartmentId={selectedDepartmentId}
              onSelectDepartment={setSelectedDepartmentId}
              onStartInquiryForCategory={handleStartInquiryForCategory}
              onOpenAssumptions={() => setAssumptionsOpen(true)}
            />
          )}

          {activeView === 'knowledge' && (
            <KnowledgeBase
              key={`${kbCategoryKey.category}-${kbCategoryKey.nonce}`}
              initialCategory={kbCategoryKey.category}
              onOpenDepartment={handleOpenDepartment}
              onTryPromptInFinder={handleTryPromptInFinder}
            />
          )}

          {activeView === 'history' && (
            <SavedHistory
              items={savedInquiries}
              onReopen={handleReopenInquiry}
              onDelete={handleDeleteInquiry}
              onClearAll={handleClearAllHistory}
              onStartNew={handleStartNewFromTopBar}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
            <p>
              CampusAssist demo build · Contact details are illustrative placeholders
              (no real college claims).
            </p>
            <button
              type="button"
              onClick={() => setAssumptionsOpen(true)}
              className="text-slate-600 hover:text-slate-900 hover:underline self-start sm:self-auto whitespace-nowrap"
            >
              View data &amp; assumptions
            </button>
          </div>
        </footer>
      </div>

      <DataAssumptionsModal
        open={assumptionsOpen}
        onClose={() => setAssumptionsOpen(false)}
      />
    </div>
  );
}

export default App;
