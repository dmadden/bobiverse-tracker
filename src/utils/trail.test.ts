import { describe, it, expect } from 'vitest';
import type { LocationInterval, StarSystem, TimePoint } from '../types';
import { buildTrail } from './trail';

const tp = (book: number, chapter: number, year: number): TimePoint => ({ book, chapter, year });

const sol: StarSystem = { id: 'sol', name: 'Sol', x: 0, y: 0, type: 'home' };
const epsilon: StarSystem = { id: 'epsilon', name: 'Epsilon Eridani', x: 10, y: 5, type: 'star' };
const proxima: StarSystem = { id: 'proxima', name: 'Proxima Centauri', x: 4, y: 3, type: 'star' };

const systemById = new Map<string, StarSystem>([
  ['sol', sol],
  ['epsilon', epsilon],
  ['proxima', proxima],
]);

const bobId = 'bob';

describe('buildTrail', () => {
  it('returns empty array when bob has no intervals', () => {
    const result = buildTrail(bobId, [], systemById, tp(1, 5, 2133));
    expect(result).toEqual([]);
  });

  it('returns empty array when no intervals are at or before point', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 10, 2140),
        to: null,
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
    ];
    const result = buildTrail(bobId, intervals, systemById, tp(1, 5, 2133));
    expect(result).toEqual([]);
  });

  it('returns system coords for a stationed interval', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 1, 2133),
        to: tp(1, 8, 2133),
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
    ];
    const result = buildTrail(bobId, intervals, systemById, tp(1, 5, 2133));
    expect(result).toEqual([{ x: 0, y: 0 }]);
  });

  it('stationed then in-flight: produces origin + interpolated position for current leg', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 1, 2133),
        to: tp(1, 8, 2133),
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
      {
        bobId,
        from: tp(1, 8, 2133),
        to: tp(1, 14, 2143),
        status: 'in-flight',
        locationId: null,
        originId: 'sol',
        destinationId: 'epsilon',
      },
    ];
    const midPoint = tp(1, 11, 2138);
    const result = buildTrail(bobId, intervals, systemById, midPoint);
    expect(result.length).toBe(2);
    expect(result[0]).toEqual({ x: 0, y: 0 });
    const progress = (2138 - 2133) / (2143 - 2133);
    expect(result[1].x).toBeCloseTo(0 + progress * (10 - 0), 5);
    expect(result[1].y).toBeCloseTo(0 + progress * (5 - 0), 5);
  });

  it('completed in-flight leg ends at destination coords', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 1, 2133),
        to: tp(1, 8, 2133),
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
      {
        bobId,
        from: tp(1, 8, 2133),
        to: tp(1, 14, 2143),
        status: 'in-flight',
        locationId: null,
        originId: 'sol',
        destinationId: 'epsilon',
      },
      {
        bobId,
        from: tp(1, 14, 2143),
        to: null,
        status: 'stationed',
        locationId: 'epsilon',
        originId: null,
        destinationId: null,
      },
    ];
    const result = buildTrail(bobId, intervals, systemById, tp(1, 20, 2150));
    expect(result.length).toBe(2);
    expect(result[0]).toEqual({ x: 0, y: 0 });
    expect(result[1]).toEqual({ x: 10, y: 5 });
  });

  it('consecutive duplicate points are collapsed', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 1, 2133),
        to: tp(1, 8, 2133),
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
      {
        bobId,
        from: tp(1, 8, 2133),
        to: null,
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
    ];
    const result = buildTrail(bobId, intervals, systemById, tp(1, 15, 2145));
    expect(result).toEqual([{ x: 0, y: 0 }]);
  });

  it('skips unknown/destroyed intervals', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 1, 2133),
        to: tp(1, 8, 2133),
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
      {
        bobId,
        from: tp(1, 8, 2133),
        to: tp(1, 12, 2140),
        status: 'destroyed',
        locationId: null,
        originId: null,
        destinationId: null,
      },
    ];
    const result = buildTrail(bobId, intervals, systemById, tp(1, 10, 2137));
    expect(result).toEqual([{ x: 0, y: 0 }]);
  });

  it('skips intervals referencing unknown systems', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 1, 2133),
        to: null,
        status: 'stationed',
        locationId: 'unknown-system-id',
        originId: null,
        destinationId: null,
      },
    ];
    const result = buildTrail(bobId, intervals, systemById, tp(1, 5, 2133));
    expect(result).toEqual([]);
  });

  it('ignores intervals belonging to other bobs', () => {
    const intervals: LocationInterval[] = [
      {
        bobId: 'other-bob',
        from: tp(1, 1, 2133),
        to: null,
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
    ];
    const result = buildTrail(bobId, intervals, systemById, tp(1, 5, 2133));
    expect(result).toEqual([]);
  });

  it('current in-flight leg with null to uses progress 0 and shows origin', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 1, 2133),
        to: null,
        status: 'in-flight',
        locationId: null,
        originId: 'sol',
        destinationId: 'epsilon',
      },
    ];
    const result = buildTrail(bobId, intervals, systemById, tp(1, 5, 2135));
    expect(result.length).toBe(1);
    expect(result[0]).toEqual({ x: 0, y: 0 });
  });

  it('full journey: stationed → flew → stationed → flying again', () => {
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 1, 2133),
        to: tp(1, 4, 2133),
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
      {
        bobId,
        from: tp(1, 4, 2133),
        to: tp(1, 8, 2143),
        status: 'in-flight',
        locationId: null,
        originId: 'sol',
        destinationId: 'epsilon',
      },
      {
        bobId,
        from: tp(1, 8, 2143),
        to: tp(1, 12, 2145),
        status: 'stationed',
        locationId: 'epsilon',
        originId: null,
        destinationId: null,
      },
      {
        bobId,
        from: tp(1, 12, 2145),
        to: tp(1, 20, 2155),
        status: 'in-flight',
        locationId: null,
        originId: 'epsilon',
        destinationId: 'proxima',
      },
    ];
    const midSecondLeg = tp(1, 16, 2150);
    const result = buildTrail(bobId, intervals, systemById, midSecondLeg);
    expect(result.length).toBe(3);
    expect(result[0]).toEqual({ x: 0, y: 0 });
    expect(result[1]).toEqual({ x: 10, y: 5 });
    const progress = (2150 - 2145) / (2155 - 2145);
    expect(result[2].x).toBeCloseTo(10 + progress * (4 - 10), 5);
    expect(result[2].y).toBeCloseTo(5 + progress * (3 - 5), 5);
  });

  it('skips off-map systems (they live in a fixed gutter, not the map space)', () => {
    const offmap: StarSystem = {
      id: 'jabberwocky',
      name: 'Jabberwocky',
      x: 28,
      y: 8,
      type: 'unknown',
      region: 'offmap',
    };
    const systems = new Map(systemById);
    systems.set('jabberwocky', offmap);
    const intervals: LocationInterval[] = [
      {
        bobId,
        from: tp(1, 5, 2140),
        to: tp(1, 10, 2145),
        status: 'stationed',
        locationId: 'sol',
        originId: null,
        destinationId: null,
      },
      {
        bobId,
        from: tp(1, 10, 2145),
        to: null,
        status: 'stationed',
        locationId: 'jabberwocky',
        originId: null,
        destinationId: null,
      },
    ];
    const result = buildTrail(bobId, intervals, systems, tp(1, 12, 2150));
    expect(result).toEqual([{ x: 0, y: 0 }]);
  });
});
