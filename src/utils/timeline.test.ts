import { describe, it, expect } from 'vitest';
import type { Bob, TimelineEvent, TimePoint } from '../types';
import {
  compareTimePoints,
  sortTimelinePoints,
  eventsUpTo,
  descendantsOf,
  lineageOf,
  latestPointIndexAtOrBefore,
  pointForBookChapter,
} from './timeline';

const tp = (book: number, chapter: number, year: number): TimePoint => ({ book, chapter, year });

const makeEvent = (id: string, book: number, chapter: number, year: number): TimelineEvent => ({
  id,
  year,
  book,
  chapter,
  bobIds: [],
  type: 'discovery',
  locationId: null,
  description: id,
});

describe('compareTimePoints', () => {
  it('orders by in-universe date, not chapter (POV threads interleave)', () => {
    expect(compareTimePoints(tp(1, 22, 2150), tp(1, 21, 2157))).toBeLessThan(0);
  });

  it('orders by month within a year', () => {
    const apr: TimePoint = { year: 2165, month: 'Apr', book: 1, chapter: 27 };
    const oct: TimePoint = { year: 2165, month: 'Oct', book: 1, chapter: 39 };
    expect(compareTimePoints(apr, oct)).toBeLessThan(0);
  });

  it('breaks date ties by book then chapter', () => {
    expect(compareTimePoints(tp(1, 17, 2145), tp(1, 18, 2145))).toBeLessThan(0);
    expect(compareTimePoints(tp(2, 1, 2145), tp(1, 18, 2145))).toBeGreaterThan(0);
  });

  it('treats identical points as equal', () => {
    expect(compareTimePoints(tp(1, 17, 2145), tp(1, 17, 2145))).toBe(0);
  });

  it('breaks date and book ties by part before chapter', () => {
    const p1c30: TimePoint = { year: 2334, month: 'Jul', book: 4, part: 1, chapter: 30 };
    const p2c1: TimePoint = { year: 2334, month: 'Jul', book: 4, part: 2, chapter: 1 };
    expect(compareTimePoints(p1c30, p2c1)).toBeLessThan(0);
  });
});

describe('sortTimelinePoints', () => {
  it('returns unique points in story order', () => {
    const events = [
      makeEvent('c', 1, 20, 2145),
      makeEvent('a', 1, 1, 2016),
      makeEvent('b', 1, 17, 2145),
      makeEvent('b2', 1, 17, 2145),
    ];
    const points = sortTimelinePoints(events);
    expect(points.map((p) => p.chapter)).toEqual([1, 17, 20]);
  });
});

describe('eventsUpTo', () => {
  const events = [
    makeEvent('a', 1, 1, 2016),
    makeEvent('b', 1, 17, 2145),
    makeEvent('c', 1, 28, 2157),
  ];

  it('includes events at or before the selected point', () => {
    expect(eventsUpTo(events, tp(1, 17, 2145)).map((e) => e.id)).toEqual(['a', 'b']);
  });

  it('returns all events at the end of the timeline', () => {
    expect(eventsUpTo(events, tp(1, 60, 2180))).toHaveLength(3);
  });

  it('returns empty before the first event', () => {
    expect(eventsUpTo(events, tp(1, 0, 2000))).toHaveLength(0);
  });
});

const family: Bob[] = [
  { id: 'bob', name: 'Bob', kind: 'bob', parentId: null, generation: 0, firstAppears: tp(1, 2, 2133) },
  { id: 'bill', name: 'Bill', kind: 'bob', parentId: 'bob', generation: 1, firstAppears: tp(1, 17, 2145) },
  { id: 'riker', name: 'Riker', kind: 'bob', parentId: 'bob', generation: 1, firstAppears: tp(1, 17, 2145) },
  { id: 'garfield', name: 'Garfield', kind: 'bob', parentId: 'bill', generation: 2, firstAppears: tp(1, 32, 2158) },
];

describe('descendantsOf', () => {
  it('finds transitive descendants', () => {
    expect(descendantsOf('bob', family).sort()).toEqual(['bill', 'garfield', 'riker']);
  });

  it('returns empty for a leaf', () => {
    expect(descendantsOf('garfield', family)).toEqual([]);
  });

  it('terminates on a parentId cycle instead of looping forever', () => {
    const cyclic: Bob[] = [
      { id: 'a', name: 'A', kind: 'bob', parentId: 'b', generation: 1, firstAppears: tp(1, 1, 2100) },
      { id: 'b', name: 'B', kind: 'bob', parentId: 'a', generation: 1, firstAppears: tp(1, 2, 2100) },
    ];
    expect(descendantsOf('a', cyclic).sort()).toEqual(['b']);
  });
});

describe('latestPointIndexAtOrBefore', () => {
  const points = [tp(1, 2, 2133), tp(1, 17, 2145), tp(1, 28, 2157)];

  it('returns the exact match index', () => {
    expect(latestPointIndexAtOrBefore(points, tp(1, 17, 2145))).toBe(1);
  });

  it('returns the latest earlier point for an in-between chapter', () => {
    expect(latestPointIndexAtOrBefore(points, tp(1, 20, 2150))).toBe(1);
  });

  it('clamps to 0 before the first point', () => {
    expect(latestPointIndexAtOrBefore(points, tp(1, 1, 2016))).toBe(0);
  });

  it('returns the last index past the end', () => {
    expect(latestPointIndexAtOrBefore(points, tp(2, 1, 2200))).toBe(2);
  });
});

describe('pointForBookChapter', () => {
  const points = [tp(1, 8, 2133), tp(1, 14, 2144), tp(1, 28, 2157)];

  it('returns the existing point when the chapter has an event', () => {
    expect(pointForBookChapter(points, 1, 14)).toEqual(tp(1, 14, 2144));
  });

  it('borrows the date of the nearest known chapter, preferring the earlier one on ties', () => {
    const p = pointForBookChapter(points, 1, 21);
    expect(p.book).toBe(1);
    expect(p.chapter).toBe(21);
    expect(p.year).toBe(2144);
  });

  it('uses the nearest chapter past the end', () => {
    expect(pointForBookChapter(points, 1, 50).year).toBe(2157);
  });

  it('uses the nearest chapter before the start', () => {
    expect(pointForBookChapter(points, 1, 3).year).toBe(2133);
  });

  it('matches within the requested part only', () => {
    const parted: TimePoint[] = [
      { year: 2334, month: 'Jun', book: 4, part: 1, chapter: 17 },
      { year: 2334, month: 'Sep', book: 4, part: 2, chapter: 22 },
    ];
    expect(pointForBookChapter(parted, 4, 22, 2).month).toBe('Sep');
    expect(pointForBookChapter(parted, 4, 20, 1).month).toBe('Jun');
  });
});

describe('lineageOf', () => {
  it('includes self, ancestors, and descendants', () => {
    expect(lineageOf('bill', family).sort()).toEqual(['bill', 'bob', 'garfield']);
  });

  it('terminates on a parentId cycle instead of looping forever', () => {
    const cyclic: Bob[] = [
      { id: 'a', name: 'A', kind: 'bob', parentId: 'b', generation: 1, firstAppears: tp(1, 1, 2100) },
      { id: 'b', name: 'B', kind: 'bob', parentId: 'a', generation: 1, firstAppears: tp(1, 2, 2100) },
    ];
    expect([...new Set(lineageOf('a', cyclic))].sort()).toEqual(['a', 'b']);
  });
});
