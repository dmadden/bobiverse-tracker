import { describe, expect, it } from 'vitest';
import { primaryTypeForPoints } from './density';
import type { TimelineEvent, TimePoint } from '../types';

const pt = (book: number, chapter: number, part?: number): TimePoint => ({
  year: 2000 + book * 10 + chapter,
  book,
  part,
  chapter,
});

const ev = (
  book: number,
  chapter: number,
  type: TimelineEvent['type'],
  part?: number,
): TimelineEvent => ({
  id: `${book}-${part ?? 0}-${chapter}-${type}`,
  year: 2000 + book * 10 + chapter,
  book,
  part,
  chapter,
  bobIds: ['bob1'],
  type,
  locationId: null,
  description: '',
});

describe('primaryTypeForPoints', () => {
  it('returns the type for a point with a single event', () => {
    const points = [pt(1, 5)];
    const events = [ev(1, 5, 'clone')];
    expect(primaryTypeForPoints(points, events)).toEqual(['clone']);
  });

  it('returns null for a point with no matching event', () => {
    const points = [pt(1, 5)];
    const events = [ev(2, 3, 'arrival')];
    expect(primaryTypeForPoints(points, events)).toEqual([null]);
  });

  it('returns the highest-priority type when multiple events share a point', () => {
    const points = [pt(1, 5)];
    const events = [ev(1, 5, 'stationed'), ev(1, 5, 'battle')];
    expect(primaryTypeForPoints(points, events)).toEqual(['battle']);
  });

  it('battle beats clone', () => {
    const points = [pt(1, 5)];
    const events = [ev(1, 5, 'clone'), ev(1, 5, 'battle')];
    expect(primaryTypeForPoints(points, events)).toEqual(['battle']);
  });

  it('clone beats arrival', () => {
    const points = [pt(1, 5)];
    const events = [ev(1, 5, 'arrival'), ev(1, 5, 'clone')];
    expect(primaryTypeForPoints(points, events)).toEqual(['clone']);
  });

  it('arrival beats departure', () => {
    const points = [pt(1, 5)];
    const events = [ev(1, 5, 'departure'), ev(1, 5, 'arrival')];
    expect(primaryTypeForPoints(points, events)).toEqual(['arrival']);
  });

  it('departure beats discovery', () => {
    const points = [pt(1, 5)];
    const events = [ev(1, 5, 'discovery'), ev(1, 5, 'departure')];
    expect(primaryTypeForPoints(points, events)).toEqual(['departure']);
  });

  it('discovery beats in-flight', () => {
    const points = [pt(1, 5)];
    const events = [ev(1, 5, 'in-flight'), ev(1, 5, 'discovery')];
    expect(primaryTypeForPoints(points, events)).toEqual(['discovery']);
  });

  it('in-flight beats stationed', () => {
    const points = [pt(1, 5)];
    const events = [ev(1, 5, 'stationed'), ev(1, 5, 'in-flight')];
    expect(primaryTypeForPoints(points, events)).toEqual(['in-flight']);
  });

  it('returns aligned results for multiple points', () => {
    const points = [pt(1, 3), pt(1, 5), pt(2, 1)];
    const events = [ev(1, 5, 'arrival'), ev(2, 1, 'battle')];
    expect(primaryTypeForPoints(points, events)).toEqual([null, 'arrival', 'battle']);
  });

  it('distinguishes points by part', () => {
    const points = [pt(4, 1, 1), pt(4, 1, 2)];
    const events = [ev(4, 1, 'clone', 1), ev(4, 1, 'battle', 2)];
    expect(primaryTypeForPoints(points, events)).toEqual(['clone', 'battle']);
  });

  it('returns empty array for empty inputs', () => {
    expect(primaryTypeForPoints([], [])).toEqual([]);
  });

  it('output length matches points length', () => {
    const points = [pt(1, 1), pt(1, 2), pt(1, 3)];
    const events = [ev(1, 2, 'clone')];
    const result = primaryTypeForPoints(points, events);
    expect(result).toHaveLength(3);
  });
});
