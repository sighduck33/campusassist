import { describe, expect, it } from 'vitest';
import departmentsRaw from '../../data/departments.json';
import faqsRaw from '../../data/faqs.json';
import issuesRaw from '../../data/issues.json';
import type { Department, FaqItem, IssuePlaybook, VerificationStatus } from '../../types/campus';

const departments = departmentsRaw as Department[];
const issues = issuesRaw as IssuePlaybook[];
const faqs = faqsRaw as FaqItem[];

const VALID_VERIFICATION_STATUSES: VerificationStatus[] = [
  'verified_general',
  'sample_placeholder',
];

const EXPECTED_DEPARTMENT_IDS = [
  'registrar',
  'financial-aid',
  'it-helpdesk',
  'housing-dining',
  'health-counseling',
  'campus-safety',
  'library',
  'career-services',
  'student-services-general',
];

const EXPECTED_PLAYBOOK_IDS = [
  'course-registration-add-drop',
  'transcript-grade-audit',
  'tuition-billing-hold',
  'scholarship-aid-disbursement',
  'it-account-login-mfa',
  'it-wifi-network-software',
  'housing-maintenance-lockout',
  'housing-roommate-mealplan',
  'health-medical-counseling',
  'safety-incident-lostfound',
  'safety-parking-citations',
  'library-loans-research',
  'career-internship-resume',
];

describe('JSON data integrity', () => {
  it('contains all 9 expected departments with unique IDs and exactly one fallback desk', () => {
    expect(departments).toHaveLength(9);

    const ids = departments.map((dept) => dept.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(EXPECTED_DEPARTMENT_IDS));

    const fallbacks = departments.filter((dept) => dept.isFallback);
    expect(fallbacks).toHaveLength(1);
    expect(fallbacks[0].id).toBe('student-services-general');
  });

  it('requires complete metadata and properly labeled placeholder contacts for every department', () => {
    for (const dept of departments) {
      expect(dept.name.trim().length).toBeGreaterThan(0);
      expect(dept.shortName.trim().length).toBeGreaterThan(0);
      expect(dept.categoryLabel.trim().length).toBeGreaterThan(0);
      expect(dept.description.trim().length).toBeGreaterThan(0);
      expect(dept.handles.length).toBeGreaterThan(0);
      expect(dept.doesNotHandle.length).toBeGreaterThan(0);
      expect(dept.verificationNote.trim().length).toBeGreaterThan(0);

      // Placeholder demo data must never masquerade as real institutional contacts
      expect(dept.verificationStatus).toBe('sample_placeholder');
      expect(dept.email).toMatch(/@campus-demo\.example\.edu$/);
      expect(dept.phone).toMatch(/^\(555\) 01\d-\d{4}/);
      expect(dept.location).toMatch(/^Sample:/i);
      expect(dept.hours).toMatch(/^Sample:/i);
    }
  });

  it('contains all 13 expected issue playbooks with unique playbook and step IDs', () => {
    expect(issues).toHaveLength(13);

    const playbookIds = issues.map((pb) => pb.id);
    expect(new Set(playbookIds).size).toBe(playbookIds.length);
    expect(playbookIds).toEqual(expect.arrayContaining(EXPECTED_PLAYBOOK_IDS));

    const stepIds = issues.flatMap((pb) => pb.nextSteps.map((step) => step.id));
    expect(new Set(stepIds).size).toBe(stepIds.length);
  });

  it('links every issue playbook to a valid department with matching category and non-empty rules', () => {
    const deptById = new Map(departments.map((dept) => [dept.id, dept]));

    for (const pb of issues) {
      const dept = deptById.get(pb.departmentId);
      expect(dept, `Playbook "${pb.id}" references missing department "${pb.departmentId}"`).toBeDefined();
      expect(dept?.isFallback).not.toBe(true);
      expect(pb.category).toBe(dept?.category);

      expect(pb.title.trim().length).toBeGreaterThan(0);
      expect(pb.summary.trim().length).toBeGreaterThan(0);
      expect(pb.phrases.length).toBeGreaterThan(0);
      expect(pb.keywords.length).toBeGreaterThan(0);
      expect(pb.nextSteps.length).toBeGreaterThan(0);
      expect(pb.requiredDocuments.length).toBeGreaterThan(0);
      expect(pb.emailSubjectTemplate.trim().length).toBeGreaterThan(0);
      expect(pb.verificationNote.trim().length).toBeGreaterThan(0);

      for (const step of pb.nextSteps) {
        expect(step.title.trim().length).toBeGreaterThan(0);
        expect(step.detail.trim().length).toBeGreaterThan(0);
        expect(VALID_VERIFICATION_STATUSES).toContain(step.verificationStatus);
      }

      for (const doc of pb.requiredDocuments) {
        expect(doc.name.trim().length).toBeGreaterThan(0);
        expect(typeof doc.required).toBe('boolean');
        expect(doc.note.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('validates all FAQ entries have unique IDs, valid department links, and valid verification labels', () => {
    expect(faqs.length).toBe(16);

    const faqIds = faqs.map((faq) => faq.id);
    expect(new Set(faqIds).size).toBe(faqIds.length);

    const deptById = new Map(departments.map((dept) => [dept.id, dept]));

    for (const faq of faqs) {
      const dept = deptById.get(faq.departmentId);
      expect(dept, `FAQ "${faq.id}" references missing department "${faq.departmentId}"`).toBeDefined();
      expect(faq.category).toBe(dept?.category);
      expect(['FAQ', 'Procedure']).toContain(faq.type);
      expect(VALID_VERIFICATION_STATUSES).toContain(faq.verificationStatus);
      expect(faq.question.trim().length).toBeGreaterThan(0);
      expect(faq.answer.trim().length).toBeGreaterThan(0);
      expect(faq.samplePrompt.trim().length).toBeGreaterThanOrEqual(10);
      expect(faq.sourceNote.trim().length).toBeGreaterThan(0);

      if (faq.type === 'Procedure') {
        expect(faq.steps?.length ?? 0).toBeGreaterThan(0);
      }
    }
  });
});
