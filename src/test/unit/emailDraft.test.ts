import { describe, expect, it } from 'vitest';
import { getDepartmentById, getFallbackDepartment, getPlaybookById } from '../../lib/campusData';
import { buildEmailDraft } from '../../lib/classifier';

describe('buildEmailDraft()', () => {
  it('builds a subject, recipient, urgency label, trimmed query, and document list from a matched playbook', () => {
    const dept = getDepartmentById('registrar')!;
    const playbook = getPlaybookById('course-registration-add-drop')!;

    const draft = buildEmailDraft(
      dept,
      playbook,
      '   Need to drop CS101 before the deadline.   ',
      'time_sensitive'
    );

    expect(draft.to).toBe(dept.email);
    expect(draft.subject).toBe(playbook.emailSubjectTemplate);
    expect(draft.body).toContain(`Hello ${dept.name} team,`);
    expect(draft.body).toContain('(Time-sensitive priority)');
    expect(draft.body).toContain('"Need to drop CS101 before the deadline."');
    expect(draft.body).toContain('Prepared details / attachments:');
    expect(draft.body).toContain('Student ID number (required)');
    expect(draft.body).toContain('Screenshot of registration error (if applicable)');
    // Non-health departments must NOT include the medical-privacy notice
    expect(draft.body).not.toMatch(/omit sensitive medical diagnoses/i);
  });

  it('uses a generic subject and omits the attachments block when playbook is null', () => {
    const fallback = getFallbackDepartment();
    const draft = buildEmailDraft(fallback, null, 'General campus question', 'standard');

    expect(draft.to).toBe(fallback.email);
    expect(draft.subject).toBe('Student Support Inquiry — [Student ID]');
    expect(draft.body).toContain('(Standard priority)');
    expect(draft.body).not.toContain('Prepared details / attachments:');
    expect(draft.body).not.toMatch(/omit sensitive medical diagnoses/i);
  });

  it('includes the urgent priority label and medical-privacy reminder for health-counseling', () => {
    const healthDept = getDepartmentById('health-counseling')!;
    const healthPlaybook = getPlaybookById('health-medical-counseling')!;

    const draft = buildEmailDraft(
      healthDept,
      healthPlaybook,
      'Need to schedule an intake appointment.',
      'urgent'
    );

    expect(draft.to).toBe('wellness@campus-demo.example.edu');
    expect(draft.body).toContain('(Urgent priority)');
    expect(draft.body).toMatch(/omit sensitive medical diagnoses or records from plain email/i);
  });
});
