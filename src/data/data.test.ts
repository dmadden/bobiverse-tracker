import { describe, it, expect } from 'vitest';
import { bobs } from './bobs';
import { starSystems } from './starSystems';
import { timelineEvents } from './timelineEvents';
import { locationIntervals } from './locationIntervals';

const bobIds = new Set(bobs.map((b) => b.id));
const systemIds = new Set(starSystems.map((s) => s.id));

describe('data integrity', () => {
  it('covers every chapter 1..max of every seeded book/part with no gaps', () => {
    const groups = new Set(timelineEvents.map((e) => `${e.book}:${e.part ?? 0}`));
    for (const key of groups) {
      const [book, part] = key.split(':').map(Number);
      const chapters = timelineEvents
        .filter((e) => e.book === book && (e.part ?? 0) === part)
        .map((e) => e.chapter);
      const present = new Set(chapters);
      const maxCh = Math.max(...chapters);
      const missing = [];
      for (let ch = 1; ch <= maxCh; ch++) {
        if (!present.has(ch)) missing.push(ch);
      }
      const label = part ? `book ${book} part ${part}` : `book ${book}`;
      expect(missing, label).toEqual([]);
    }
  });

  it('has unique event ids', () => {
    const ids = timelineEvents.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has unique bob ids', () => {
    const ids = bobs.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has unique star system ids', () => {
    const ids = starSystems.map((s) => s.id);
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

  it('has no parentId cycles', () => {
    const parentOf = new Map(bobs.map((b) => [b.id, b.parentId]));
    const cyclic: string[] = [];
    for (const b of bobs) {
      const seen = new Set<string>();
      let current: string | null = b.id;
      while (current !== null) {
        if (seen.has(current)) {
          cyclic.push(b.id);
          break;
        }
        seen.add(current);
        current = parentOf.get(current) ?? null;
      }
    }
    expect(cyclic).toEqual([]);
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
      // 'unknown' intervals carry no location fields by design.
    }
  });
});
