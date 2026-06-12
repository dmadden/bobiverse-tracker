import { describe, it, expect } from 'vitest';
import { bobs } from './bobs';
import { starSystems } from './starSystems';
import { timelineEvents } from './timelineEvents';
import { locationIntervals } from './locationIntervals';

const bobIds = new Set(bobs.map((b) => b.id));
const systemIds = new Set(starSystems.map((s) => s.id));

describe('data integrity', () => {
  it('covers every chapter of every seeded book with an event', () => {
    const chapterCounts: Record<number, number> = { 1: 61, 2: 77, 3: 76 };
    for (const [book, count] of Object.entries(chapterCounts)) {
      const chapters = new Set(
        timelineEvents.filter((e) => e.book === Number(book)).map((e) => e.chapter),
      );
      const missing = [];
      for (let ch = 1; ch <= count; ch++) {
        if (!chapters.has(ch)) missing.push(ch);
      }
      expect(missing, `book ${book}`).toEqual([]);
    }
  });

  it('has unique event ids', () => {
    const ids = timelineEvents.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('references only known bobs from events', () => {
    const unknown = timelineEvents.flatMap((e) => e.bobIds.filter((id) => !bobIds.has(id)));
    expect(unknown).toEqual([]);
  });

  it('references only known systems from events', () => {
    const unknown = timelineEvents
      .map((e) => e.locationId)
      .filter((id): id is string => id !== null && !systemIds.has(id));
    expect(unknown).toEqual([]);
  });

  it('references only known bobs and systems from intervals', () => {
    for (const i of locationIntervals) {
      expect(bobIds.has(i.bobId), `bob ${i.bobId}`).toBe(true);
      for (const loc of [i.locationId, i.originId, i.destinationId]) {
        if (loc !== null) expect(systemIds.has(loc), `system ${loc}`).toBe(true);
      }
    }
  });

  it('references only known parents from bobs', () => {
    const unknown = bobs.filter((b) => b.parentId !== null && !bobIds.has(b.parentId));
    expect(unknown).toEqual([]);
  });

  it('gives every bob at least one location interval', () => {
    const covered = new Set(locationIntervals.map((i) => i.bobId));
    const uncovered = bobs.filter((b) => !covered.has(b.id)).map((b) => b.id);
    expect(uncovered).toEqual([]);
  });

  it('sets the right fields for each interval status', () => {
    for (const i of locationIntervals) {
      if (i.status === 'in-flight') {
        expect(i.originId, `${i.bobId} in-flight originId`).not.toBeNull();
        expect(i.destinationId, `${i.bobId} in-flight destinationId`).not.toBeNull();
      } else if (i.status === 'stationed' || i.status === 'destroyed') {
        expect(i.locationId, `${i.bobId} ${i.status} locationId`).not.toBeNull();
      }
    }
  });
});
