import { describe, it, expect } from 'vitest';
import { serializeState, parseState } from './urlState';
import type { AppUrlState } from './urlState';

describe('serializeState', () => {
  it('produces no leading # character', () => {
    const result = serializeState({ book: 1, chapter: 17, maxBook: 2, selection: null });
    expect(result[0]).not.toBe('#');
  });

  it('encodes book, chapter, maxBook', () => {
    const result = serializeState({ book: 1, chapter: 17, maxBook: 2, selection: null });
    expect(result).toContain('b=1');
    expect(result).toContain('c=17');
    expect(result).toContain('max=2');
  });

  it('omits p when part is undefined', () => {
    const result = serializeState({ book: 1, chapter: 17, maxBook: 2, selection: null });
    expect(result).not.toContain('p=');
  });

  it('includes p when part is defined', () => {
    const result = serializeState({ book: 4, part: 2, chapter: 5, maxBook: 4, selection: null });
    expect(result).toContain('p=2');
  });

  it('omits selKind and selId when selection is null', () => {
    const result = serializeState({ book: 1, chapter: 5, maxBook: 2, selection: null });
    expect(result).not.toContain('selKind');
    expect(result).not.toContain('selId');
  });

  it('includes selKind and selId for bob selection', () => {
    const state: AppUrlState = {
      book: 2,
      chapter: 10,
      maxBook: 2,
      selection: { kind: 'bob', id: 'bob-riker' },
    };
    const result = serializeState(state);
    expect(result).toContain('selKind=bob');
    expect(result).toContain('selId=bob-riker');
  });

  it('includes selKind and selId for system selection', () => {
    const state: AppUrlState = {
      book: 2,
      chapter: 10,
      maxBook: 2,
      selection: { kind: 'system', id: 'sol' },
    };
    const result = serializeState(state);
    expect(result).toContain('selKind=system');
    expect(result).toContain('selId=sol');
  });
});

describe('parseState', () => {
  it('returns null for empty string', () => {
    expect(parseState('')).toBeNull();
  });

  it('returns null for whitespace-only string', () => {
    expect(parseState('   ')).toBeNull();
  });

  it('round-trips: no selection, no part', () => {
    const original: AppUrlState = { book: 1, chapter: 17, maxBook: 2, selection: null };
    const parsed = parseState(serializeState(original));
    expect(parsed?.book).toBe(1);
    expect(parsed?.chapter).toBe(17);
    expect(parsed?.maxBook).toBe(2);
  });

  it('round-trips: bob selection', () => {
    const original: AppUrlState = {
      book: 2,
      chapter: 10,
      maxBook: 2,
      selection: { kind: 'bob', id: 'bob-riker' },
    };
    const parsed = parseState(serializeState(original));
    expect(parsed?.book).toBe(2);
    expect(parsed?.chapter).toBe(10);
    expect(parsed?.maxBook).toBe(2);
    expect(parsed?.selection).toEqual({ kind: 'bob', id: 'bob-riker' });
  });

  it('round-trips: system selection', () => {
    const original: AppUrlState = {
      book: 3,
      chapter: 4,
      maxBook: 3,
      selection: { kind: 'system', id: 'epsilon-eridani' },
    };
    const parsed = parseState(serializeState(original));
    expect(parsed?.selection).toEqual({ kind: 'system', id: 'epsilon-eridani' });
  });

  it('round-trips: with part', () => {
    const original: AppUrlState = { book: 4, part: 2, chapter: 5, maxBook: 4, selection: null };
    const parsed = parseState(serializeState(original));
    expect(parsed?.book).toBe(4);
    expect(parsed?.part).toBe(2);
    expect(parsed?.chapter).toBe(5);
  });

  it('does not throw on garbage input', () => {
    expect(() => parseState('garbage&&&')).not.toThrow();
  });

  it('returns null or safe partial for non-numeric book/chapter', () => {
    const result = parseState('b=abc&c=xyz&max=2');
    if (result !== null) {
      expect(result.book).toBeUndefined();
      expect(result.chapter).toBeUndefined();
    }
  });

  it('does not set book for an empty-string numeric value', () => {
    expect(() => parseState('b=&c=5')).not.toThrow();
    const result = parseState('b=&c=5');
    expect(result?.book).toBeUndefined();
    expect(result?.chapter).toBe(5);
  });

  it('does not include selection when selKind is invalid', () => {
    const result = parseState('b=1&c=5&max=2&selKind=alien&selId=foo');
    expect(result?.selection).toBeUndefined();
  });

  it('does not include selection when selId is empty', () => {
    const result = parseState('b=1&c=5&max=2&selKind=bob&selId=');
    expect(result?.selection).toBeUndefined();
  });

  it('does not include selection when only selKind is present', () => {
    const result = parseState('b=1&c=5&max=2&selKind=bob');
    expect(result?.selection).toBeUndefined();
  });

  it('does not include selection when only selId is present', () => {
    const result = parseState('b=1&c=5&max=2&selId=bob-riker');
    expect(result?.selection).toBeUndefined();
  });

  it('omits part from parsed result when not present in hash', () => {
    const result = parseState('b=1&c=17&max=2');
    expect(result?.part).toBeUndefined();
  });
});
