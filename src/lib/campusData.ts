import departmentsRaw from '../data/departments.json';
import issuesRaw from '../data/issues.json';
import faqsRaw from '../data/faqs.json';
import type { Department, FaqItem, IssueCategoryId, IssuePlaybook } from '../types/campus';

export const DEPARTMENTS: Department[] = departmentsRaw as Department[];
export const ISSUE_PLAYBOOKS: IssuePlaybook[] = issuesRaw as IssuePlaybook[];
export const FAQ_ITEMS: FaqItem[] = faqsRaw as FaqItem[];

export const CATEGORY_OPTIONS: Array<{ id: IssueCategoryId; label: string }> = [
  { id: 'auto', label: 'Auto-detect category' },
  { id: 'academic', label: 'Academic & Registration' },
  { id: 'financial', label: 'Financial Aid & Billing' },
  { id: 'it', label: 'IT & Campus Portal' },
  { id: 'housing', label: 'Housing & Dining' },
  { id: 'health', label: 'Health & Counseling' },
  { id: 'safety', label: 'Safety & Emergency' },
  { id: 'library', label: 'Library & Research' },
  { id: 'career', label: 'Career & Internships' },
];

export interface ExamplePrompt {
  id: string;
  label: string;
  kind: 'Clear match' | 'Ambiguous' | 'Out of scope';
  text: string;
}

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    id: 'ex-mfa',
    label: 'Lost 2FA phone',
    kind: 'Clear match',
    text: 'I got a new phone and I am locked out of my authenticator app so I cannot log in to Canvas or student email.',
  },
  {
    id: 'ex-hold',
    label: 'Hold blocking enrollment',
    kind: 'Ambiguous',
    text: 'My scholarship has not disbursed yet and now a financial hold is blocking my course registration before the add drop deadline.',
  },
  {
    id: 'ex-dorm',
    label: 'Dorm sink leak',
    kind: 'Clear match',
    text: 'There is a water leak under the sink in my residence hall room and the heating is not turning on.',
  },
  {
    id: 'ex-scope',
    label: 'Unrelated query',
    kind: 'Out of scope',
    text: 'How do I replace the brake pads and change engine oil on a 2018 sedan at home?',
  },
];

export function getDepartmentById(id: string): Department | undefined {
  return DEPARTMENTS.find((dept) => dept.id === id);
}

export function getFallbackDepartment(): Department {
  return (
    DEPARTMENTS.find((dept) => dept.isFallback) ??
    DEPARTMENTS[0]
  );
}

export function getPlaybookById(id: string): IssuePlaybook | undefined {
  return ISSUE_PLAYBOOKS.find((pb) => pb.id === id);
}

export function getCategoryLabel(categoryId: IssueCategoryId): string {
  return CATEGORY_OPTIONS.find((c) => c.id === categoryId)?.label ?? 'General';
}
