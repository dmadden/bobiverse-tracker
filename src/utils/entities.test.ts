import { describe, it, expect } from 'vitest';
import type { Bob } from '../types';
import { isBob, kindLabel, nameAtPoint } from './entities';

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

describe('kindLabel', () => {
  it('capitalizes each kind', () => {
    expect(kindLabel('bob')).toBe('Bob');
    expect(kindLabel('human')).toBe('Human');
    expect(kindLabel('alien')).toBe('Alien');
  });
});

const riker: Bob = {
  id: 'riker',
  name: 'Riker',
  kind: 'bob',
  parentId: 'bob',
  generation: 1,
  firstAppears: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
  aliases: [{ name: 'Will', fromBook: 4 }],
};

const noAliases: Bob = {
  id: 'bill',
  name: 'Bill',
  kind: 'bob',
  parentId: 'bob',
  generation: 1,
  firstAppears: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
};

const multiAlias: Bob = {
  id: 'multi',
  name: 'Original',
  kind: 'bob',
  parentId: null,
  generation: 0,
  firstAppears: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
  aliases: [
    { name: 'Middle', fromBook: 3 },
    { name: 'Latest', fromBook: 5 },
  ],
};

describe('nameAtPoint', () => {
  it('returns base name when maxBook is below the alias threshold', () => {
    expect(nameAtPoint(riker, 2)).toBe('Riker');
  });

  it('returns alias name when maxBook equals the alias fromBook', () => {
    expect(nameAtPoint(riker, 4)).toBe('Will');
  });

  it('returns alias name when maxBook exceeds the alias fromBook', () => {
    expect(nameAtPoint(riker, 5)).toBe('Will');
  });

  it('returns base name for an entity with no aliases at any cap', () => {
    expect(nameAtPoint(noAliases, 1)).toBe('Bill');
    expect(nameAtPoint(noAliases, 99)).toBe('Bill');
  });

  it('returns the highest qualifying alias when several qualify', () => {
    expect(nameAtPoint(multiAlias, 4)).toBe('Middle');
    expect(nameAtPoint(multiAlias, 6)).toBe('Latest');
  });
});
