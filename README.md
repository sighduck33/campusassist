# CampusAssist

An intelligent campus assistance web application that helps college students identify the right campus department for their problems, understand why it was recommended, and follow actionable next steps.

## Architecture & File Structure

```text
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                        # React entry point
    ├── App.tsx                         # Dashboard shell & state orchestration
    ├── index.css                       # Tailwind CSS v4 & typography tokens
    ├── types/
    │   └── campus.ts                   # Shared TypeScript interfaces
    ├── data/                           # Local structured JSON datasets
    │   ├── departments.json            # Campus offices (illustrative demo contacts)
    │   ├── issues.json                 # Weighted issue playbooks & checklists
    │   └── faqs.json                   # Knowledge base FAQs & procedures
    ├── lib/                            # Pure logic decoupled from UI
    │   ├── campusData.ts               # Typed JSON accessors & sample scenarios
    │   ├── classifier.ts               # Input validation & rule-based scorer
    │   └── storage.ts                  # Safe localStorage persistence helper
    └── components/                     # Reusable UI components
        ├── Sidebar.tsx
        ├── TopBar.tsx
        ├── ProblemForm.tsx
        ├── ClassificationResult.tsx
        ├── SkeletonResult.tsx
        ├── DepartmentDirectory.tsx
        ├── KnowledgeBase.tsx
        ├── SavedHistory.tsx
        └── DataAssumptionsModal.tsx
```

## Key Features

- **Validated Problem Submission**: Inline validation, character counter, optional category hint, urgency toggle, and one-click sample scenarios (clear match, ambiguous multi-department query, and out-of-scope query).
- **Explainable Rule-Based Classification**: Deterministic tokenizer, weighted phrase/keyword/stem/synonym matching, negative keyword disambiguation, safety/emergency keyword override, ambiguity comparison view, and graceful unsupported-query handling.
- **Actionable Guidance**: Interactive step-by-step checklists, required document lists, and copyable pre-filled email templates persisted locally in `localStorage`.
- **Transparent Data Labeling**: Distinguishes **General guidance** from **Illustrative sample** directory contacts (`@campus-demo.example.edu` and `555-01xx` placeholders).
- **Maintainable Knowledge Base**: Searchable and filterable FAQs/procedures loaded from `src/data/faqs.json`.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
