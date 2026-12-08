import { describe, expect, it } from 'vitest';
import { validateProblemInput } from '../../lib/classifier';

describe('validateProblemInput()', () => {
  it('rejects empty and whitespace-only strings', () => {
    for (const input of ['', '   ', '\n\t  \r\n']) {
      const result = validateProblemInput(input);
      expect(result.valid).toBe(false);
      expect(result.error).toMatch(/please describe your campus issue/i);
    }
  });

  it('rejects input shorter than 10 trimmed characters', () => {
    const result = validateProblemInput('wifi down');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('10 characters');

    const padded = validateProblemInput('   too short   ');
    expect(padded.valid).toBe(false);
    expect(padded.error).toContain('10 characters');
  });

  it('accepts valid multi-word input at the exact 10-character minimum boundary', () => {
    const exactMin = 'wifi issue'; // 10 chars, 9 letters, 2 words
    expect(exactMin.length).toBe(10);

    const result = validateProblemInput(exactMin);
    expect(result).toEqual({ valid: true, error: null });
  });

  it('accepts input at the exact 1200-character maximum boundary and rejects 1201 characters', () => {
    const validMax = `${'wifi down '.repeat(120)}`.trim(); // 1199 chars
    const paddedTo1200 = `${validMax}!`;
    expect(paddedTo1200.length).toBe(1200);
    expect(validateProblemInput(paddedTo1200)).toEqual({ valid: true, error: null });

    const overMax = `${paddedTo1200}a`;
    expect(overMax.length).toBe(1201);
    const rejected = validateProblemInput(overMax);
    expect(rejected.valid).toBe(false);
    expect(rejected.error).toContain('1201/1200');
  });

  it('rejects inputs made of only numbers, symbols, or fewer than 6 letters', () => {
    for (const input of ['1234567890!!!', '!!! ??? ### ---', 'ab 123456789 cd']) {
      const result = validateProblemInput(input);
      expect(result.valid).toBe(false);
      expect(result.error).toMatch(/words describing your issue/i);
    }
  });

  it('rejects a single long word even when it meets the character minimum', () => {
    const result = validateProblemInput('transcripts');
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/2 or more words/i);
  });

  it('accepts normal campus issue descriptions with punctuation and apostrophes', () => {
    const result = validateProblemInput(
      "I can't log in to Canvas because my 2FA app stopped working on my new phone."
    );
    expect(result).toEqual({ valid: true, error: null });
  });
});
