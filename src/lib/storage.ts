import type { SavedInquiry } from '../types/campus';

const STORAGE_KEY = 'campusassist_saved_inquiries_v1';
const MAX_SAVED_ITEMS = 25;

export function loadSavedInquiries(): SavedInquiry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedInquiry[];
  } catch {
    return [];
  }
}

export function persistSavedInquiries(items: SavedInquiry[]): boolean {
  try {
    const trimmed = items.slice(0, MAX_SAVED_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    return true;
  } catch {
    return false;
  }
}
