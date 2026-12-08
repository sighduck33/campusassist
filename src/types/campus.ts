export type VerificationStatus = 'verified_general' | 'sample_placeholder';

export type IssueCategoryId =
  | 'auto'
  | 'academic'
  | 'financial'
  | 'it'
  | 'housing'
  | 'health'
  | 'safety'
  | 'library'
  | 'career';

export type UrgencyLevel = 'standard' | 'time_sensitive' | 'urgent';

export interface Department {
  id: string;
  name: string;
  shortName: string;
  category: Exclude<IssueCategoryId, 'auto'>;
  categoryLabel: string;
  description: string;
  handles: string[];
  doesNotHandle: string[];
  location: string;
  hours: string;
  email: string;
  phone: string;
  portalLabel: string;
  typicalResponse: string;
  isFallback?: boolean;
  verificationStatus: VerificationStatus;
  verificationNote: string;
}

export interface GuidanceStep {
  id: string;
  title: string;
  detail: string;
  verificationStatus: VerificationStatus;
}

export interface RequiredDocument {
  name: string;
  required: boolean;
  note: string;
}

export interface IssuePlaybook {
  id: string;
  departmentId: string;
  category: Exclude<IssueCategoryId, 'auto'>;
  title: string;
  summary: string;
  phrases: string[];
  keywords: string[];
  negativeKeywords: string[];
  typicalTimeline: string;
  emailSubjectTemplate: string;
  nextSteps: GuidanceStep[];
  requiredDocuments: RequiredDocument[];
  verificationNote: string;
}

export interface FaqItem {
  id: string;
  departmentId: string;
  category: Exclude<IssueCategoryId, 'auto'>;
  categoryLabel: string;
  type: 'FAQ' | 'Procedure';
  question: string;
  answer: string;
  steps?: string[];
  documents?: string[];
  samplePrompt: string;
  verificationStatus: VerificationStatus;
  sourceNote: string;
}

export interface ClassificationCandidate {
  department: Department;
  playbook: IssuePlaybook;
  score: number;
  confidence: 'High' | 'Medium' | 'Low';
  matchedPhrases: string[];
  matchedKeywords: string[];
  categoryHintApplied: boolean;
  explanation: string;
}

export type ClassificationStatus = 'matched' | 'ambiguous' | 'unsupported' | 'emergency';

export interface ClassificationResult {
  id: string;
  timestamp: string;
  query: string;
  selectedCategory: IssueCategoryId;
  urgency: UrgencyLevel;
  status: ClassificationStatus;
  primaryMatch: ClassificationCandidate | null;
  alternatives: ClassificationCandidate[];
  fallbackDepartment: Department;
  safetyAlert: {
    triggered: boolean;
    matchedTerms: string[];
    message: string;
  } | null;
  summaryReason: string;
  suggestions: string[];
}

export interface SavedInquiry {
  id: string;
  createdAt: string;
  result: ClassificationResult;
  activePlaybookId: string | null;
  completedStepIds: string[];
  checkedDocuments: string[];
}

export interface ValidationResult {
  valid: boolean;
  error: string | null;
}
