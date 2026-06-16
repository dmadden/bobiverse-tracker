import type { Bob, TimelineEvent, TimePoint } from '../types';

const MONTH_INDEX: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

/** Continuous in-universe time value: year plus month fraction. */
export function toNumericTime(p: TimePoint): number {
  return p.year + (p.month !== undefined ? MONTH_INDEX[p.month] / 12 : 0);
}

/**
 * In-universe chronological order. Chapters are NOT chronological in the
 * books (POV threads interleave), so (year, month) is canonical and
 * (book, chapter) only breaks ties.
 */
export function compareTimePoints(a: TimePoint, b: TimePoint): number {
  const dt = toNumericTime(a) - toNumericTime(b);
  if (dt !== 0) return dt;
  if (a.book !== b.book) return a.book - b.book;
  if ((a.part ?? 0) !== (b.part ?? 0)) return (a.part ?? 0) - (b.part ?? 0);
  return a.chapter - b.chapter;
}

const pointKey = (p: TimePoint) => `${p.book}:${p.part ?? 0}:${p.chapter}`;

/** Unique timeline points from events, in story order. These drive the slider. */
export function sortTimelinePoints(events: TimelineEvent[]): TimePoint[] {
  const byKey = new Map<string, TimePoint>();
  for (const e of events) {
    const point: TimePoint = {
      year: e.year,
      month: e.month,
      book: e.book,
      part: e.part,
      chapter: e.chapter,
    };
    if (!byKey.has(pointKey(point))) byKey.set(pointKey(point), point);
  }
  return [...byKey.values()].sort(compareTimePoints);
}

/** All events at or before the selected point, in story order. */
export function eventsUpTo(events: TimelineEvent[], point: TimePoint): TimelineEvent[] {
  return events
    .filter((e) => compareTimePoints(e, point) <= 0)
    .sort(compareTimePoints);
}

/**
 * Index of the latest point at or before `point`, clamped to 0 — keeps the
 * slider in sync when an arbitrary book/chapter is selected.
 */
export function latestPointIndexAtOrBefore(points: TimePoint[], point: TimePoint): number {
  let index = 0;
  for (const [i, p] of points.entries()) {
    if (compareTimePoints(p, point) <= 0) index = i;
  }
  return index;
}

/**
 * A TimePoint for any book/chapter, even one with no event. Chapter numbers
 * are not chronological, so an unknown chapter borrows the date of the
 * nearest known chapter in the same book (preferring the earlier one on a
 * distance tie) rather than interpolating.
 */
export function pointForBookChapter(
  points: TimePoint[],
  book: number,
  chapter: number,
  part?: number,
): TimePoint {
  const inBook = points.filter((p) => p.book === book && (p.part ?? 0) === (part ?? 0));
  const exact = inBook.find((p) => p.chapter === chapter);
  if (exact) return exact;

  let nearest: TimePoint | undefined;
  for (const p of inBook) {
    if (!nearest) {
      nearest = p;
      continue;
    }
    const d = Math.abs(p.chapter - chapter);
    const nd = Math.abs(nearest.chapter - chapter);
    if (d < nd || (d === nd && p.chapter < nearest.chapter)) nearest = p;
  }
  const source = nearest ?? points[0];
  return { year: source?.year ?? 0, month: source?.month, book, part, chapter };
}

/** Transitive descendants (clone tree) of a Bob. */
export function descendantsOf(bobId: string, bobs: Bob[]): string[] {
  const childrenByParent = new Map<string, string[]>();
  for (const b of bobs) {
    if (b.parentId === null) continue;
    const siblings = childrenByParent.get(b.parentId) ?? [];
    siblings.push(b.id);
    childrenByParent.set(b.parentId, siblings);
  }
  const result: string[] = [];
  const seen = new Set<string>([bobId]);
  const queue = [...(childrenByParent.get(bobId) ?? [])];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(id);
    queue.push(...(childrenByParent.get(id) ?? []));
  }
  return result;
}

/** Self + ancestors + descendants — the highlight set for "lineage only" mode. */
export function lineageOf(bobId: string, bobs: Bob[]): string[] {
  const byId = new Map(bobs.map((b) => [b.id, b]));
  const ancestors: string[] = [];
  const seen = new Set<string>([bobId]);
  let current = byId.get(bobId)?.parentId ?? null;
  while (current !== null && !seen.has(current)) {
    seen.add(current);
    ancestors.push(current);
    current = byId.get(current)?.parentId ?? null;
  }
  return [bobId, ...ancestors, ...descendantsOf(bobId, bobs)];
}
