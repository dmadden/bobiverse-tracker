import { describe, it, expect } from 'vitest';
import type { Bob, TimelineEvent, TimePoint } from '../types';
import {
  compareTimePoints,
  sortTimelinePoints,
  eventsUpTo,
  descendantsOf,
  lineageOf,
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
  it('orders by book before chapter or year', () => {
    expect(compareTimePoints(tp(1, 60, 2180), tp(2, 1, 2160))).toBeLessThan(0);
  });

  it('orders by chapter within the same book', () => {
    expect(compareTimePoints(tp(1, 17, 2145), tp(1, 14, 2144))).toBeGreaterThan(0);
  });

  it('treats identical book/chapter as equal', () => {
    expect(compareTimePoints(tp(1, 17, 2145), tp(1, 17, 2145))).toBe(0);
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
  { id: 'bob', name: 'Bob', parentId: null, generation: 0, firstAppears: tp(1, 2, 2133) },
  { id: 'bill', name: 'Bill', parentId: 'bob', generation: 1, firstAppears: tp(1, 17, 2145) },
  { id: 'riker', name: 'Riker', parentId: 'bob', generation: 1, firstAppears: tp(1, 17, 2145) },
  { id: 'garfield', name: 'Garfield', parentId: 'bill', generation: 2, firstAppears: tp(1, 32, 2158) },
];

describe('descendantsOf', () => {
  it('finds transitive descendants', () => {
    expect(descendantsOf('bob', family).sort()).toEqual(['bill', 'garfield', 'riker']);
  });

  it('returns empty for a leaf', () => {
    expect(descendantsOf('garfield', family)).toEqual([]);
  });
});

describe('lineageOf', () => {
  it('includes self, ancestors, and descendants', () => {
    expect(lineageOf('bill', family).sort()).toEqual(['bill', 'bob', 'garfield']);
  });
});
