import type { LocationInterval, StarSystem, TimePoint } from '../types';
import { compareTimePoints } from './timeline';
import { inFlightProgress } from './interpolation';

export interface TrailPoint {
  x: number;
  y: number;
}

export function buildTrail(
  bobId: string,
  intervals: LocationInterval[],
  systemById: Map<string, StarSystem>,
  point: TimePoint,
): TrailPoint[] {
  const bobIntervals = intervals
    .filter((iv) => iv.bobId === bobId && compareTimePoints(iv.from, point) <= 0)
    .sort((a, b) => compareTimePoints(a.from, b.from));

  const points: TrailPoint[] = [];

  // Off-map systems live in a fixed gutter overlay, not the zoomed map space,
  // so trail segments to/from them can't be drawn correctly here — skip them.
  const onMap = (s: StarSystem | undefined): s is StarSystem =>
    s !== undefined && s.region !== 'offmap';

  for (const iv of bobIntervals) {
    if (iv.status === 'stationed') {
      const system = iv.locationId !== null ? systemById.get(iv.locationId) : undefined;
      if (!onMap(system)) continue;
      points.push({ x: system.x, y: system.y });
    } else if (iv.status === 'in-flight') {
      const origin = iv.originId !== null ? systemById.get(iv.originId) : undefined;
      const dest = iv.destinationId !== null ? systemById.get(iv.destinationId) : undefined;
      if (!onMap(origin) || !onMap(dest)) continue;

      points.push({ x: origin.x, y: origin.y });

      const isCurrent = iv.to === null || compareTimePoints(point, iv.to) <= 0;
      if (isCurrent) {
        const progress = iv.to ? inFlightProgress(iv.from, iv.to, point) : 0;
        points.push({
          x: origin.x + progress * (dest.x - origin.x),
          y: origin.y + progress * (dest.y - origin.y),
        });
      } else {
        points.push({ x: dest.x, y: dest.y });
      }
    }
  }

  const collapsed: TrailPoint[] = [];
  for (const p of points) {
    const prev = collapsed[collapsed.length - 1];
    if (!prev || prev.x !== p.x || prev.y !== p.y) {
      collapsed.push(p);
    }
  }
  return collapsed;
}
