import { describe, expect, it } from 'vitest';
import {
  CATEGORY_OPTIONS,
  DEPARTMENTS,
  EXAMPLE_PROMPTS,
  FAQ_ITEMS,
  ISSUE_PLAYBOOKS,
  getCategoryLabel,
  getDepartmentById,
  getFallbackDepartment,
  getPlaybookById,
} from '../../lib/campusData';
import type { IssueCategoryId } from '../../types/campus';

describe('campusData helpers', () => {
  it('exposes the complete collections from the local JSON datasets', () => {
    expect(DEPARTMENTS).toHaveLength(9);
    expect(ISSUE_PLAYBOOKS).toHaveLength(13);
    expect(FAQ_ITEMS).toHaveLength(16);
    expect(CATEGORY_OPTIONS).toHaveLength(9);
    expect(EXAMPLE_PROMPTS).toHaveLength(4);
  });

  it('retrieves known departments by ID and returns undefined for unknown identifiers', () => {
    const registrar = getDepartmentById('registrar');
    expect(registrar).toBeDefined();
    expect(registrar?.name).toBe('Office of the Registrar');
    expect(registrar?.category).toBe('academic');

    const fallback = getDepartmentById('student-services-general');
    expect(fallback?.isFallback).toBe(true);

    expect(getDepartmentById('nonexistent-office')).toBeUndefined();
    expect(getDepartmentById('')).toBeUndefined();
    expect(getDepartmentById('REGISTRAR')).toBeUndefined();
  });

  it('returns the General Student Services Desk as the fallback department', () => {
    const fallback = getFallbackDepartment();
    expect(fallback.id).toBe('student-services-general');
    expect(fallback.name).toBe('General Student Services Desk');
    expect(fallback.isFallback).toBe(true);
  });

  it('retrieves known issue playbooks by ID and returns undefined for unknown IDs', () => {
    const pb = getPlaybookById('it-account-login-mfa');
    expect(pb).toBeDefined();
    expect(pb?.departmentId).toBe('it-helpdesk');
    expect(pb?.nextSteps.length).toBeGreaterThan(0);

    expect(getPlaybookById('missing-playbook')).toBeUndefined();
    expect(getPlaybookById('')).toBeUndefined();
  });

  it('resolves labels for all configured category IDs and falls back to "General" for unknown values', () => {
    expect(getCategoryLabel('auto')).toBe('Auto-detect category');
    expect(getCategoryLabel('academic')).toBe('Academic & Registration');
    expect(getCategoryLabel('financial')).toBe('Financial Aid & Billing');
    expect(getCategoryLabel('it')).toBe('IT & Campus Portal');
    expect(getCategoryLabel('housing')).toBe('Housing & Dining');
    expect(getCategoryLabel('health')).toBe('Health & Counseling');
    expect(getCategoryLabel('safety')).toBe('Safety & Emergency');
    expect(getCategoryLabel('library')).toBe('Library & Research');
    expect(getCategoryLabel('career')).toBe('Career & Internships');

    expect(getCategoryLabel('unknown-cat' as IssueCategoryId)).toBe('General');
  });

  it('provides built-in example prompts covering clear, ambiguous, and out-of-scope scenarios', () => {
    const kinds = EXAMPLE_PROMPTS.map((item) => item.kind);
    expect(kinds).toContain('Clear match');
    expect(kinds).toContain('Ambiguous');
    expect(kinds).toContain('Out of scope');

    for (const example of EXAMPLE_PROMPTS) {
      expect(example.id.trim().length).toBeGreaterThan(0);
      expect(example.label.trim().length).toBeGreaterThan(0);
      expect(example.text.trim().length).toBeGreaterThanOrEqual(10);
    }
  });
});
