import { describe, it, expect } from 'vitest';
import type { Bob, LocationInterval, TimePoint } from '../types';
import { resolveBobLocations, inFlightProgress, clusterOffsets } from './interpolation';

const tp = (book: number, chapter: number, year: number): TimePoint => ({ book, chapter, year });

const bobs: Bob[] = [
  { id: 'bob', name: 'Bob', kind: 'bob', parentId: null, generation: 0, firstAppears: tp(1, 2, 2133) },
  { id: 'riker', name: 'Riker', kind: 'bob', parentId: 'bob', generation: 1, firstAppears: tp(1, 17, 2145) },
];

const intervals: LocationInterval[] = [
  {
    bobId: 'bob',
    from: tp(1, 2, 2133),
    to: tp(1, 8, 2133),
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bob',
    from: tp(1, 8, 2133),
    to: tp(1, 14, 2144),
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: 'epsilon-eridani',
  },
  {
    bobId: 'bob',
    from: tp(1, 14, 2144),
    to: null,
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'riker',
    from: tp(1, 17, 2145),
    to: null,
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
];

describe('resolveBobLocations', () => {
  it('resolves a stationed Bob', () => {
    const result = resolveBobLocations(bobs, intervals, tp(1, 3, 2133));
    const bob = result.find((r) => r.bobId === 'bob')!;
    expect(bob.status).toBe('stationed');
    expect(bob.locationId).toBe('sol');
    expect(bob.exists).toBe(true);
  });

  it('resolves an in-flight Bob with progress', () => {
    const result = resolveBobLocations(bobs, intervals, tp(1, 10, 2139));
    const bob = result.find((r) => r.bobId === 'bob')!;
    expect(bob.status).toBe('in-flight');
    expect(bob.originId).toBe('sol');
    expect(bob.destinationId).toBe('epsilon-eridani');
    expect(bob.progress).toBeCloseTo((2139 - 2133) / (2144 - 2133), 5);
  });

  it('marks a not-yet-created Bob as non-existent', () => {
    const result = resolveBobLocations(bobs, intervals, tp(1, 5, 2133));
    const riker = result.find((r) => r.bobId === 'riker')!;
    expect(riker.exists).toBe(false);
  });

  it('uses open-ended intervals for late points', () => {
    const result = resolveBobLocations(bobs, intervals, tp(1, 60, 2180));
    const bob = result.find((r) => r.bobId === 'bob')!;
    expect(bob.status).toBe('stationed');
    expect(bob.locationId).toBe('epsilon-eridani');
  });

  it('assigns a shared boundary point to the later interval', () => {
    const result = resolveBobLocations(bobs, intervals, tp(1, 14, 2144));
    const bob = result.find((r) => r.bobId === 'bob')!;
    expect(bob.status).toBe('stationed');
    expect(bob.locationId).toBe('epsilon-eridani');
  });

  it('returns unknown when a Bob exists but has no covering interval', () => {
    const orphan: Bob = {
      id: 'orphan',
      name: 'Orphan',
      kind: 'bob',
      parentId: null,
      generation: 0,
      firstAppears: tp(1, 1, 2016),
    };
    const result = resolveBobLocations([orphan], [], tp(1, 5, 2133));
    expect(result[0].exists).toBe(true);
    expect(result[0].status).toBe('unknown');
    expect(result[0].locationId).toBeNull();
  });
});

describe('inFlightProgress', () => {
  it('clamps below the interval start to 0', () => {
    expect(inFlightProgress(tp(1, 8, 2133), tp(1, 14, 2144), tp(1, 1, 2100))).toBe(0);
  });

  it('clamps past the interval end to 1', () => {
    expect(inFlightProgress(tp(1, 8, 2133), tp(1, 14, 2144), tp(1, 20, 2200))).toBe(1);
  });

  it('returns 0.5 halfway through by year', () => {
    expect(inFlightProgress(tp(1, 1, 2100), tp(1, 10, 2110), tp(1, 5, 2105))).toBeCloseTo(0.5, 5);
  });

  it('returns 0 for a zero-duration interval instead of dividing by zero', () => {
    expect(inFlightProgress(tp(1, 1, 2100), tp(1, 2, 2100), tp(1, 1, 2100))).toBe(0);
  });
});

describe('clusterOffsets', () => {
  it('returns a single centered offset for one item', () => {
    expect(clusterOffsets(1, 10)).toEqual([{ dx: 0, dy: 0 }]);
  });

  it('spreads n items on a circle of the given radius', () => {
    const offsets = clusterOffsets(4, 10);
    expect(offsets).toHaveLength(4);
    for (const { dx, dy } of offsets) {
      expect(Math.hypot(dx, dy)).toBeCloseTo(10, 5);
    }
    const unique = new Set(offsets.map((o) => `${o.dx.toFixed(3)},${o.dy.toFixed(3)}`));
    expect(unique.size).toBe(4);
  });
});
