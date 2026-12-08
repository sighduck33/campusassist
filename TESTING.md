# Automated Testing Guide — CampusAssist

CampusAssist uses a lightweight, reproducible automated test suite built on **Vitest** and **React Testing Library**. All unit and integration tests exercise the real classification engine (`src/lib/classifier.ts`), real local JSON datasets (`src/data/*.json`), and real `localStorage` persistence—never mocked classifier outcomes.

## Testing Tools Used

All testing packages are installed in `devDependencies` only:

- **`vitest` (`^5.1.2`)** — Vite-native test runner with TypeScript and JSON support (`vitest.config.ts`).
- **`jsdom` (`^31.0.1`)** — Browser-like DOM environment for React component and `localStorage` tests.
- **`@testing-library/react` (`^16.3.3`)** — React 19–compatible component rendering and accessibility-first queries.
- **`@testing-library/user-event` (`^14.6.14`)** — Realistic user typing, clicking, and tab/checkbox interactions.
- **`@testing-library/jest-dom` (`^8.0.0`)** — Semantic DOM assertions (`toBeInTheDocument`, `toHaveAttribute`, `toBeChecked`).

## Installing Dependencies

```bash
npm install
```

*(If running in a Bun environment matching `bun.lock`, `bun install` installs the same dependencies.)*

## Running Tests & Checks

Run the complete test suite once:

```bash
npm run test
```

Run tests in interactive watch mode:

```bash
npm run test:watch
```

Run TypeScript strict type-checking and production build:

```bash
npm run lint
npm run build
```

## What Each Test Group Verifies

### Unit Tests (`src/test/unit/` — 57 tests)

| File | Tests | What It Verifies |
|---|---:|---|
| `classifier.test.ts` | 28 | Real `classifyProblem()` across all **9 departments** and all **13 issue playbooks**, regional/colloquial synonyms, stemming, negative-keyword disambiguation, built-in ambiguous `ex-hold` prompt + dual-department overlap, unsupported queries (with and without category hints), emergency-only alerts (`primaryMatch: null`), emergency + genuine playbook queries, category hint boosts, and deterministic scoring/unique IDs. |
| `storage.test.ts` | 8 | `loadSavedInquiries()` and `persistSavedInquiries()` for empty storage, save/retrieve round-trips, updating checklist progress and deleting entries, the 25-item maximum cap, malformed JSON, non-array JSON, `SecurityError` on read, and `QuotaExceededError` on write. |
| `validation.test.ts` | 7 | `validateProblemInput()` for empty/whitespace strings, `< 10` character rejection, exact `10`- and `1200`-character boundaries, `1201`-character rejection, symbol/number-only input, single-word input, and valid multi-word descriptions. |
| `campusData.test.ts` | 6 | Exported JSON collection counts, `getDepartmentById()`, `getFallbackDepartment()`, `getPlaybookById()`, `getCategoryLabel()`, built-in `EXAMPLE_PROMPTS`, and unknown/case-sensitive ID handling. |
| `dataIntegrity.test.ts` | 5 | Structural integrity of `departments.json`, `issues.json`, and `faqs.json`: all 9 expected departments, 13 playbooks, 16 FAQs, unique IDs (departments, playbooks, checklist steps, FAQs), valid foreign keys and matching categories, non-empty required fields, and verified `sample_placeholder` labeling for demo contacts (`@campus-demo.example.edu`, `555-01xx`, `Sample:` prefixes). |
| `emailDraft.test.ts` | 3 | `buildEmailDraft()` subject selection, urgency labels, trimmed query text, required vs. optional document bullets, `null` playbook fallback, and the medical-privacy notice emitted only for `health-counseling`. |

### Component & Integration Tests (`src/test/integration/` — 10 tests)

| File | Tests | What It Verifies |
|---|---:|---|
| `ProblemSubmissionFlow.test.tsx` | 6 | End-to-end `<App />` workflows using real classification: accessible inline validation error (`role="alert"`, `aria-invalid`) on empty submit; clear IT submission + interactive checklist toggle (`0/4` → `1/4`) + expandable email draft; ambiguous `ex-hold` multi-department comparison tabs switching active guidance (`Registrar` ↔ `Financial Aid`); emergency-only crisis banner (`911`/`988`/`112`) with unavailable-classification panel and no fabricated department/email draft; emergency + genuine counseling playbook rendering; and unsupported query state with refinement tips and fallback desk. |
| `KnowledgeAndHistory.test.tsx` | 4 | Knowledge Base live search (`eduroam`), FAQ accordion expand (`aria-expanded`), empty-search state + `Show all entries` reset, and `Run in Problem Finder` deep link; Saved Guidance empty state, persisting checklist progress across views, labeling emergency-only items as `No department assigned`, reopening an inquiry with preserved checkboxes, deleting a single record, and two-step inline `Clear history` (`Cancel` vs. `Confirm clear`). |

## Verified Execution Results

Last executed via `npm run test`, `npm run lint`, and `npm run build`:

- **`npm run test` (`vitest run` v5.1.2)**: **8 / 8 test files passed, 67 / 67 tests passed, 0 failed** (`10.83s`).
  - `src/test/unit/classifier.test.ts` — 28 passed
  - `src/test/unit/storage.test.ts` — 8 passed
  - `src/test/unit/validation.test.ts` — 7 passed
  - `src/test/unit/campusData.test.ts` — 6 passed
  - `src/test/unit/dataIntegrity.test.ts` — 5 passed
  - `src/test/unit/emailDraft.test.ts` — 3 passed
  - `src/test/integration/ProblemSubmissionFlow.test.tsx` — 6 passed
  - `src/test/integration/KnowledgeAndHistory.test.tsx` — 4 passed
- **`npm run lint` (`tsc --noEmit`)**: **Passed** (0 errors, 0 warnings).
- **`npm run build` (`vite build`)**: **Passed**.

## Known Limitations

- **No browser E2E runner**: Tests run in `jsdom` rather than a full browser (Playwright/Cypress were intentionally excluded to keep dependencies minimal and the repository lightweight). Visual layout, CSS responsiveness, and real clipboard permissions are not verified in `jsdom`.
- **Harmless `jsdom` scroll notice**: `jsdom` defines `window.scrollTo` as a stub that logs `Not implemented: Window's scrollTo() method` to stderr during view switches; it does not affect test assertions or runtime browser behaviour.
- **Standalone `DepartmentDirectory` & `DataAssumptionsModal` UI tests**: Focused integration coverage targets the core submission, ambiguity, emergency, unsupported, Knowledge Base, and Saved Guidance workflows; dedicated UI tests for `DepartmentDirectory` search and modal `Escape` dismissal are not included in this scope.
- **`localStorage` item shape validation**: `loadSavedInquiries()` validates `Array.isArray` on parsed JSON and handles corrupt/non-array values safely, but does not inspect individual element schemas if manually edited in browser DevTools.
- **No coverage plugin installed**: `@vitest/coverage-v8` is intentionally omitted to avoid extra dev dependencies.
