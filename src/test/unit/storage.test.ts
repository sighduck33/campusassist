import { describe, expect, it, vi } from 'vitest';
import { classifyProblem } from '../../lib/classifier';
import { loadSavedInquiries, persistSavedInquiries } from '../../lib/storage';
import type { SavedInquiry } from '../../types/campus';

const STORAGE_KEY = 'campusassist_saved_inquiries_v1';

function createSampleInquiry(index: number): SavedInquiry {
  const result = classifyProblem(
    `Campus wifi eduroam keeps disconnecting in building ${index}.`
  );
  return {
    id: `TEST-${index}`,
    createdAt: `2026-12-07T12:00:${String(index % 60).padStart(2, '0')}.000Z`,
    result: { ...result, id: `TEST-${index}` },
    activePlaybookId: result.primaryMatch?.playbook.id ?? null,
    completedStepIds: [],
    checkedDocuments: [],
  };
}

describe('storage helpers (localStorage)', () => {
  it('returns an empty array when storage has no saved record key', () => {
    expect(loadSavedInquiries()).toEqual([]);
  });

  it('persists and retrieves valid SavedInquiry records intact', () => {
    const inquiry = createSampleInquiry(1);
    const saved = persistSavedInquiries([inquiry]);

    expect(saved).toBe(true);
    const loaded = loadSavedInquiries();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('TEST-1');
    expect(loaded[0].result.primaryMatch?.department.id).toBe('it-helpdesk');
    expect(loaded[0].activePlaybookId).toBe('it-wifi-network-software');
  });

  it('supports updating checklist state and deleting records through persistSavedInquiries()', () => {
    const first = createSampleInquiry(1);
    const second = createSampleInquiry(2);
    expect(persistSavedInquiries([first, second])).toBe(true);

    // Update first record's completed steps & checked documents
    const updatedFirst: SavedInquiry = {
      ...first,
      completedStepIds: ['net-1', 'net-2'],
      checkedDocuments: ['Building and room number'],
    };
    expect(persistSavedInquiries([updatedFirst, second])).toBe(true);
    const afterUpdate = loadSavedInquiries();
    expect(afterUpdate[0].completedStepIds).toEqual(['net-1', 'net-2']);
    expect(afterUpdate[0].checkedDocuments).toEqual(['Building and room number']);

    // Delete first record
    expect(persistSavedInquiries([second])).toBe(true);
    const afterDelete = loadSavedInquiries();
    expect(afterDelete).toHaveLength(1);
    expect(afterDelete[0].id).toBe('TEST-2');
  });

  it('truncates persisted records to the maximum limit of 25 items (keeping the first 25)', () => {
    const many = Array.from({ length: 30 }, (_, idx) => createSampleInquiry(idx));
    expect(persistSavedInquiries(many)).toBe(true);

    const loaded = loadSavedInquiries();
    expect(loaded).toHaveLength(25);
    expect(loaded[0].id).toBe('TEST-0');
    expect(loaded[24].id).toBe('TEST-24');
    expect(loaded.some((item) => item.id === 'TEST-25')).toBe(false);
  });

  it('returns an empty array when localStorage contains malformed JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not valid json');
    expect(loadSavedInquiries()).toEqual([]);
  });

  it('returns an empty array when localStorage contains valid non-array JSON', () => {
    for (const raw of ['{"id":"obj"}', '"plain string"', '42', 'true', 'null']) {
      window.localStorage.setItem(STORAGE_KEY, raw);
      expect(loadSavedInquiries()).toEqual([]);
    }
  });

  it('returns an empty array gracefully when localStorage.getItem throws a SecurityError', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Access denied', 'SecurityError');
    });

    expect(loadSavedInquiries()).toEqual([]);
  });

  it('returns false gracefully when localStorage.setItem throws a QuotaExceededError', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    expect(persistSavedInquiries([createSampleInquiry(1)])).toBe(false);
  });
});
