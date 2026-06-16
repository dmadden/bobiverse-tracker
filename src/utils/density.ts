import type { EventType, TimelineEvent, TimePoint } from '../types';

const TYPE_PRIORITY: EventType[] = [
  'battle',
  'clone',
  'arrival',
  'departure',
  'discovery',
  'in-flight',
  'stationed',
];

const PRIORITY_RANK = new Map<EventType, number>(
  TYPE_PRIORITY.map((t, i) => [t, i]),
);

const pointKey = (book: number, part: number, chapter: number) =>
  `${book}:${part}:${chapter}`;

export function primaryTypeForPoints(
  points: TimePoint[],
  events: TimelineEvent[],
): (EventType | null)[] {
  const index = new Map<string, EventType>();

  for (const e of events) {
    const key = pointKey(e.book, e.part ?? 0, e.chapter);
    const existing = index.get(key);
    if (existing === undefined) {
      index.set(key, e.type);
    } else {
      const existingRank = PRIORITY_RANK.get(existing) ?? Infinity;
      const newRank = PRIORITY_RANK.get(e.type) ?? Infinity;
      if (newRank < existingRank) {
        index.set(key, e.type);
      }
    }
  }

  return points.map((p) => index.get(pointKey(p.book, p.part ?? 0, p.chapter)) ?? null);
}
