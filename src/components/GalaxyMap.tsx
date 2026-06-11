import { useEffect, useMemo, useRef, useState } from 'react';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomTransform } from 'd3-zoom';
import type {
  Bob,
  MapFilters,
  ResolvedBobLocation,
  Selection,
  StarSystem,
  TimelineEvent,
} from '../types';

const SCALE = 16; // px per light-year on the base map
const CLUSTER_RADIUS = 16;
const VIEW_W = 1000;
const VIEW_H = 700;

interface GalaxyMapProps {
  systems: StarSystem[];
  bobs: Bob[];
  resolved: ResolvedBobLocation[];
  eventsAtPoint: TimelineEvent[];
  filters: MapFilters;
  selection: Selection;
  lineageIds: Set<string> | null;
  onSelect: (selection: Selection) => void;
}

interface BobMarker {
  bob: Bob;
  resolved: ResolvedBobLocation;
  x: number;
  y: number;
  dimmed: boolean;
}

function clusterOffsets(n: number, radius: number): { dx: number; dy: number }[] {
  if (n <= 1) return Array.from({ length: n }, () => ({ dx: 0, dy: 0 }));
  return Array.from({ length: n }, (_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { dx: radius * Math.cos(angle), dy: radius * Math.sin(angle) };
  });
}

export function GalaxyMap({
  systems,
  bobs,
  resolved,
  eventsAtPoint,
  filters,
  selection,
  lineageIds,
  onSelect,
}: GalaxyMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [transform, setTransform] = useState<ZoomTransform>(zoomIdentity);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const zoomBehavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 6])
      .on('zoom', (event) => setTransform(event.transform));
    select(svg).call(zoomBehavior);
    return () => {
      select(svg).on('.zoom', null);
    };
  }, []);

  const systemById = useMemo(() => new Map(systems.map((s) => [s.id, s])), [systems]);
  const bobById = useMemo(() => new Map(bobs.map((b) => [b.id, b])), [bobs]);

  const px = (s: StarSystem) => ({ x: VIEW_W / 2 + s.x * SCALE, y: VIEW_H / 2 - s.y * SCALE });

  const eventSystemIds = useMemo(
    () => new Set(eventsAtPoint.map((e) => e.locationId).filter((id): id is string => id !== null)),
    [eventsAtPoint],
  );

  const { markers, flightPaths } = useMemo(() => {
    const visible = resolved.filter((r) => r.exists && r.status !== 'unknown');

    const isDimmed = (bobId: string) =>
      lineageIds !== null && filters.lineageOnly && !lineageIds.has(bobId);

    const markers: BobMarker[] = [];
    const flightPaths: { bobId: string; x1: number; y1: number; x2: number; y2: number }[] = [];

    const stationedBySystem = new Map<string, ResolvedBobLocation[]>();
    for (const r of visible) {
      if (r.status === 'stationed' && r.locationId !== null) {
        const group = stationedBySystem.get(r.locationId) ?? [];
        group.push(r);
        stationedBySystem.set(r.locationId, group);
      }
    }
    for (const [systemId, group] of stationedBySystem) {
      const system = systemById.get(systemId);
      if (!system) continue;
      const center = px(system);
      const offsets = clusterOffsets(group.length, CLUSTER_RADIUS);
      group.forEach((r, i) => {
        const bob = bobById.get(r.bobId);
        if (!bob) return;
        markers.push({
          bob,
          resolved: r,
          x: center.x + offsets[i].dx,
          y: center.y + offsets[i].dy,
          dimmed: isDimmed(r.bobId),
        });
      });
    }

    const inFlight = visible.filter((r) => r.status === 'in-flight');
    const byRoute = new Map<string, ResolvedBobLocation[]>();
    for (const r of inFlight) {
      const key = `${r.originId}->${r.destinationId}@${(r.progress ?? 0).toFixed(2)}`;
      const group = byRoute.get(key) ?? [];
      group.push(r);
      byRoute.set(key, group);
    }
    for (const group of byRoute.values()) {
      for (const [i, r] of group.entries()) {
        const origin = r.originId !== null ? systemById.get(r.originId) : undefined;
        const dest = r.destinationId !== null ? systemById.get(r.destinationId) : undefined;
        if (!origin || !dest) continue;
        const o = px(origin);
        const d = px(dest);
        const t = r.progress ?? 0;
        const offsets = clusterOffsets(group.length, 10);
        const bob = bobById.get(r.bobId);
        if (!bob) continue;
        if (!isDimmed(r.bobId)) {
          flightPaths.push({ bobId: r.bobId, x1: o.x, y1: o.y, x2: d.x, y2: d.y });
        }
        markers.push({
          bob,
          resolved: r,
          x: o.x + (d.x - o.x) * t + offsets[i].dx,
          y: o.y + (d.y - o.y) * t + offsets[i].dy,
          dimmed: isDimmed(r.bobId),
        });
      }
    }

    return { markers, flightPaths };
  }, [resolved, systemById, bobById, lineageIds, filters.lineageOnly]);

  const selectedBobId = selection?.kind === 'bob' ? selection.id : null;
  const selectedSystemId = selection?.kind === 'system' ? selection.id : null;

  return (
    <svg
      ref={svgRef}
      className="galaxy-map"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      onClick={() => onSelect(null)}
    >
      <g transform={transform.toString()}>
        {filters.showTravelPaths &&
          flightPaths.map((p) => (
            <line
              key={`path-${p.bobId}`}
              className="flight-path"
              x1={p.x1}
              y1={p.y1}
              x2={p.x2}
              y2={p.y2}
            />
          ))}

        {systems.map((s) => {
          const { x, y } = px(s);
          const hasEvent = filters.showEvents && eventSystemIds.has(s.id);
          return (
            <g
              key={s.id}
              className="system"
              transform={`translate(${x}, ${y})`}
              onClick={(e) => {
                e.stopPropagation();
                onSelect({ kind: 'system', id: s.id });
              }}
            >
              {hasEvent && <circle className="event-ring" r={13} />}
              <circle
                className={`system-dot system-${s.type} ${
                  selectedSystemId === s.id ? 'system-selected' : ''
                }`}
                r={s.type === 'home' ? 7 : 5}
              />
              {filters.showLabels && (
                <text className="system-label" y={s.type === 'home' ? 22 : 20}>
                  {s.name}
                </text>
              )}
              <title>{s.name}</title>
            </g>
          );
        })}

        {markers.map((m) => {
          const isSelected = selectedBobId === m.bob.id;
          const inLineage = lineageIds?.has(m.bob.id) ?? false;
          const statusClass = m.resolved.status === 'in-flight' ? 'bob-flying' : 'bob-stationed';
          return (
            <g
              key={m.bob.id}
              className={`bob ${m.dimmed ? 'bob-dimmed' : ''}`}
              transform={`translate(${m.x}, ${m.y})`}
              onClick={(e) => {
                e.stopPropagation();
                onSelect({ kind: 'bob', id: m.bob.id });
              }}
            >
              <circle
                className={`bob-dot ${statusClass} ${isSelected ? 'bob-selected' : ''} ${
                  !isSelected && inLineage ? 'bob-lineage' : ''
                }`}
                r={isSelected ? 6 : 4.5}
              />
              {filters.showLabels && (
                <text className="bob-label" y={-8}>
                  {m.bob.name}
                </text>
              )}
              <title>
                {m.bob.name} —{' '}
                {m.resolved.status === 'in-flight'
                  ? `in flight (${Math.round((m.resolved.progress ?? 0) * 100)}%)`
                  : m.resolved.status}
              </title>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
