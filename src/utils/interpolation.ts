import type {
  Bob,
  LocationInterval,
  ResolvedBobLocation,
  TimePoint,
} from '../types';
import { compareTimePoints, toNumericTime } from './timeline';

/** Fraction of the way through [from, to] at `point`, by calendar time, clamped to [0, 1]. */
export function inFlightProgress(from: TimePoint, to: TimePoint, point: TimePoint): number {
  const start = toNumericTime(from);
  const end = toNumericTime(to);
  if (end <= start) return 0;
  const t = (toNumericTime(point) - start) / (end - start);
  return Math.min(1, Math.max(0, t));
}

/**
 * Resolve where every Bob is at the selected point.
 * Active interval = latest `from` ≤ point among intervals still covering the
 * point (`to` null or ≥ point), so a shared boundary belongs to the later
 * interval. Bobs with no covering interval resolve to `unknown` — never throw.
 */
export function resolveBobLocations(
  bobs: Bob[],
  intervals: LocationInterval[],
  point: TimePoint,
): ResolvedBobLocation[] {
  const intervalsByBob = new Map<string, LocationInterval[]>();
  for (const interval of intervals) {
    const group = intervalsByBob.get(interval.bobId);
    if (group) group.push(interval);
    else intervalsByBob.set(interval.bobId, [interval]);
  }

  return bobs.map((bob) => {
    const exists = compareTimePoints(bob.firstAppears, point) <= 0;
    if (!exists) {
      return {
        bobId: bob.id,
        status: 'unknown',
        locationId: null,
        originId: null,
        destinationId: null,
        progress: null,
        exists: false,
      };
    }

    let active: LocationInterval | null = null;
    for (const interval of intervalsByBob.get(bob.id) ?? []) {
      if (compareTimePoints(interval.from, point) > 0) continue;
      if (interval.to !== null && compareTimePoints(point, interval.to) > 0) continue;
      if (active === null || compareTimePoints(interval.from, active.from) >= 0) {
        active = interval;
      }
    }

    if (active === null) {
      return {
        bobId: bob.id,
        status: 'unknown',
        locationId: null,
        originId: null,
        destinationId: null,
        progress: null,
        exists: true,
      };
    }

    const inFlight = active.status === 'in-flight';
    return {
      bobId: bob.id,
      status: active.status,
      locationId: active.locationId,
      originId: active.originId,
      destinationId: active.destinationId,
      progress:
        inFlight && active.to !== null ? inFlightProgress(active.from, active.to, point) : null,
      exists: true,
    };
  });
}

/**
 * Offsets to spread n co-located markers in a small circle around a system.
 * A single marker sits at the center.
 */
export function clusterOffsets(n: number, radius: number): { dx: number; dy: number }[] {
  if (n <= 1) return Array.from({ length: n }, () => ({ dx: 0, dy: 0 }));
  return Array.from({ length: n }, (_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { dx: radius * Math.cos(angle), dy: radius * Math.sin(angle) };
  });
}
