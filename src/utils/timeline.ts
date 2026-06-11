import type { Bob, TimelineEvent, TimePoint } from '../types';

/**
 * Story order: (book, chapter) is canonical; year/month break ties for
 * display data that lacks distinct chapters.
 */
export function compareTimePoints(a: TimePoint, b: TimePoint): number {
  if (a.book !== b.book) return a.book - b.book;
  if (a.chapter !== b.chapter) return a.chapter - b.chapter;
  return a.year - b.year;
}

const pointKey = (p: TimePoint) => `${p.book}:${p.chapter}`;

/** Unique timeline points from events, in story order. These drive the slider. */
export function sortTimelinePoints(events: TimelineEvent[]): TimePoint[] {
  const byKey = new Map<string, TimePoint>();
  for (const e of events) {
    const point: TimePoint = { year: e.year, month: e.month, book: e.book, chapter: e.chapter };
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
  const queue = [...(childrenByParent.get(bobId) ?? [])];
  while (queue.length > 0) {
    const id = queue.shift()!;
    result.push(id);
    queue.push(...(childrenByParent.get(id) ?? []));
  }
  return result;
}

/** Self + ancestors + descendants — the highlight set for "lineage only" mode. */
export function lineageOf(bobId: string, bobs: Bob[]): string[] {
  const byId = new Map(bobs.map((b) => [b.id, b]));
  const ancestors: string[] = [];
  let current = byId.get(bobId)?.parentId ?? null;
  while (current !== null) {
    ancestors.push(current);
    current = byId.get(current)?.parentId ?? null;
  }
  return [bobId, ...ancestors, ...descendantsOf(bobId, bobs)];
}
