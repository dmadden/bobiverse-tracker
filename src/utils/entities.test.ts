import { describe, it, expect } from 'vitest';
import type { Bob } from '../types';
import { isBob } from './entities';

const base: Omit<Bob, 'kind'> = {
  id: 'test',
  name: 'Test',
  parentId: null,
  generation: 0,
  firstAppears: { year: 2145, book: 1, chapter: 1 },
};

describe('isBob', () => {
  it('returns true for a bob entity', () => {
    expect(isBob({ ...base, kind: 'bob' })).toBe(true);
  });

  it('returns false for a human entity', () => {
    expect(isBob({ ...base, kind: 'human' })).toBe(false);
  });

  it('returns false for an alien entity', () => {
    expect(isBob({ ...base, kind: 'alien' })).toBe(false);
  });
});
