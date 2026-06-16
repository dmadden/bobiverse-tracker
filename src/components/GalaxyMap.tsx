import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { clusterOffsets } from '../utils/interpolation';
import { isBob, nameAtPoint } from '../utils/entities';
import { buildTrail } from '../utils/trail';
import type {
  Bob,
  LocationInterval,
  MapFilters,
  ResolvedBobLocation,
  Selection,
  StarSystem,
  TimelineEvent,
  TimePoint,
} from '../types';

const SCALE = 16;
const CLUSTER_RADIUS = 16;
const BOB_LABEL_MIN_ZOOM = 1.6;
const VIEW_W = 1000;
const VIEW_H = 700;

const GUTTER_X = VIEW_W - 150;
const GUTTER_HEADING_Y = 24;
const CHIP_START_Y = 50;
const CHIP_H = 28;
const CHIP_GAP = 10;
const CHIP_W = 136;
const CHIP_DOT_CX = 14;
const CHIP_LABEL_X = 26;

interface GalaxyMapProps {
  systems: StarSystem[];
  bobs: Bob[];
  resolved: ResolvedBobLocation[];
  eventsAtPoint: TimelineEvent[];
  filters: MapFilters;
  selection: Selection;
  lineageIds: Set<string> | null;
  onSelect: (selection: Selection) => void;
  maxBook: number;
  point: TimePoint;
  intervals: LocationInterval[];
  follow: boolean;
  focusNonce: number;
}

interface BobMarker {
  bob: Bob;
  resolved: ResolvedBobLocation;
  x: number;
  y: number;
  dimmed: boolean;
}

function projectXY(x: number, y: number): { x: number; y: number } {
  return { x: VIEW_W / 2 + x * SCALE, y: VIEW_H / 2 - y * SCALE };
}

function chipCenter(index: number): { x: number; y: number } {
  return {
    x: GUTTER_X + CHIP_W / 2,
    y: CHIP_START_Y + index * (CHIP_H + CHIP_GAP) + CHIP_H / 2,
  };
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
  maxBook,
  point,
  intervals,
  follow,
  focusNonce,
}: GalaxyMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | undefined>(undefined);
  const transformRef = useRef<ZoomTransform>(zoomIdentity);
  const [transform, setTransform] = useState<ZoomTransform>(zoomIdentity);
  const markersRef = useRef<BobMarker[]>([]);
  const selectionRef = useRef<Selection>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const zoomBehavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 6])
      .on('zoom', (event) => {
        transformRef.current = event.transform;
        setTransform(event.transform);
      });
    zoomRef.current = zoomBehavior;
    select(svg).call(zoomBehavior);
    return () => {
      select(svg).on('.zoom', null);
    };
  }, []);

  const { galaxySystems, offmapSystems } = useMemo(() => {
    const galaxy: StarSystem[] = [];
    const offmap: StarSystem[] = [];
    for (const s of systems) {
      if (s.region === 'offmap') offmap.push(s);
      else galaxy.push(s);
    }
    return { galaxySystems: galaxy, offmapSystems: offmap };
  }, [systems]);

  const offmapChipCenterById = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    offmapSystems.forEach((s, i) => {
      map.set(s.id, chipCenter(i));
    });
    return map;
  }, [offmapSystems]);

  const systemById = useMemo(() => new Map(systems.map((s) => [s.id, s])), [systems]);
  const bobById = useMemo(() => new Map(bobs.map((b) => [b.id, b])), [bobs]);

  const eventSystemIds = useMemo(
    () => new Set(eventsAtPoint.map((e) => e.locationId).filter((id): id is string => id !== null)),
    [eventsAtPoint],
  );

  const { galaxyMarkers, offmapMarkers, flightPaths } = useMemo(() => {
    const visible = resolved.filter(
      (r) => r.exists && (r.status === 'stationed' || r.status === 'in-flight'),
    );

    const isDimmed = (bobId: string) =>
      lineageIds !== null && filters.lineageOnly && !lineageIds.has(bobId);

    const galaxyMarkers: BobMarker[] = [];
    const offmapMarkers: BobMarker[] = [];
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
      const isOffmap = system.region === 'offmap';
      const center = isOffmap
        ? (offmapChipCenterById.get(systemId) ?? projectXY(system.x, system.y))
        : projectXY(system.x, system.y);
      const offsets = clusterOffsets(group.length, CLUSTER_RADIUS);
      group.forEach((r, i) => {
        const bob = bobById.get(r.bobId);
        if (!bob) return;
        const marker: BobMarker = {
          bob,
          resolved: r,
          x: center.x + offsets[i].dx,
          y: center.y + offsets[i].dy,
          dimmed: isDimmed(r.bobId),
        };
        if (isOffmap) offmapMarkers.push(marker);
        else galaxyMarkers.push(marker);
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
        const o = projectXY(origin.x, origin.y);
        const d = projectXY(dest.x, dest.y);
        const t = r.progress ?? 0;
        const offsets = clusterOffsets(group.length, 10);
        const bob = bobById.get(r.bobId);
        if (!bob) continue;
        if (!isDimmed(r.bobId)) {
          flightPaths.push({ bobId: r.bobId, x1: o.x, y1: o.y, x2: d.x, y2: d.y });
        }
        galaxyMarkers.push({
          bob,
          resolved: r,
          x: o.x + (d.x - o.x) * t + offsets[i].dx,
          y: o.y + (d.y - o.y) * t + offsets[i].dy,
          dimmed: isDimmed(r.bobId),
        });
      }
    }

    return { galaxyMarkers, offmapMarkers, flightPaths };
  }, [resolved, systemById, bobById, lineageIds, filters.lineageOnly, offmapChipCenterById]);

  useLayoutEffect(() => {
    markersRef.current = galaxyMarkers;
  });

  const selectedBobId = selection?.kind === 'bob' ? selection.id : null;
  const selectedSystemId = selection?.kind === 'system' ? selection.id : null;

  useLayoutEffect(() => {
    selectionRef.current = selection;
  });

  const trailPoints = useMemo(() => {
    if (!selectedBobId) return null;
    const raw = buildTrail(selectedBobId, intervals, systemById, point);
    return raw.map((pt) => projectXY(pt.x, pt.y));
  }, [selectedBobId, intervals, systemById, point]);

  useEffect(() => {
    if (!follow || !selectedBobId) return;
    const svg = svgRef.current;
    const zoomBehavior = zoomRef.current;
    if (!svg || !zoomBehavior) return;
    const marker = galaxyMarkers.find((m) => m.bob.id === selectedBobId);
    if (!marker) return;
    const k = transformRef.current.k;
    const t = zoomIdentity.translate(VIEW_W / 2 - marker.x * k, VIEW_H / 2 - marker.y * k).scale(k);
    select(svg).call(zoomBehavior.transform, t);
  }, [follow, selectedBobId, galaxyMarkers]);

  useEffect(() => {
    const sel = selectionRef.current;
    const bobId = sel?.kind === 'bob' ? sel.id : null;
    if (!bobId) return;
    const svg = svgRef.current;
    const zoomBehavior = zoomRef.current;
    if (!svg || !zoomBehavior) return;
    const marker = markersRef.current.find((m) => m.bob.id === bobId);
    if (!marker) return;
    const k = transformRef.current.k;
    const t = zoomIdentity.translate(VIEW_W / 2 - marker.x * k, VIEW_H / 2 - marker.y * k).scale(k);
    select(svg).call(zoomBehavior.transform, t);
  }, [focusNonce]);

  function renderBobMarkers(markerList: BobMarker[], showBobLabels: boolean) {
    return markerList.map((m) => {
      const isSelected = selectedBobId === m.bob.id;
      const inLineage = lineageIds?.has(m.bob.id) ?? false;
      const statusClass = m.resolved.status === 'in-flight' ? 'bob-flying' : 'bob-stationed';
      const kindClass = isBob(m.bob) ? '' : `bob-kind-${m.bob.kind}`;
      const name = nameAtPoint(m.bob, maxBook);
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
            className={`bob-dot ${statusClass} ${kindClass} ${isSelected ? 'bob-selected' : ''} ${
              !isSelected && inLineage ? 'bob-lineage' : ''
            }`}
            r={isSelected ? 6 : 4.5}
          />
          {filters.showLabels && showBobLabels && (
            <text className="bob-label" y={-8}>
              {name}
            </text>
          )}
          <title>
            {name} —{' '}
            {m.resolved.status === 'in-flight'
              ? `in flight (${Math.round((m.resolved.progress ?? 0) * 100)}%)`
              : m.resolved.status}
          </title>
        </g>
      );
    });
  }

  return (
    <svg
      ref={svgRef}
      className="galaxy-map"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      onClick={() => onSelect(null)}
      role="img"
      aria-label={`Galaxy map at ${point.year}, Book ${point.book}${point.part ? ` Part ${point.part}` : ''} Chapter ${point.chapter}`}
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

        {trailPoints && trailPoints.length >= 2 && (
          <polyline
            className="bob-trail"
            points={trailPoints.map((p) => `${p.x},${p.y}`).join(' ')}
          />
        )}

        {galaxySystems.map((s) => {
          const { x, y } = projectXY(s.x, s.y);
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

        {renderBobMarkers(galaxyMarkers, transform.k >= BOB_LABEL_MIN_ZOOM)}
      </g>

      {offmapSystems.length > 0 && (
        <g className="offmap-gutter" onClick={(e) => e.stopPropagation()}>
          <rect
            className="offmap-gutter-bg"
            x={GUTTER_X - 4}
            y={0}
            width={CHIP_W + 8}
            height={VIEW_H}
          />
          <line
            className="offmap-gutter-border"
            x1={GUTTER_X - 4}
            y1={0}
            x2={GUTTER_X - 4}
            y2={VIEW_H}
          />
          <text className="offmap-heading" x={GUTTER_X + CHIP_W / 2} y={GUTTER_HEADING_Y}>
            Off-map
          </text>
          {offmapSystems.map((s, i) => {
            const center = chipCenter(i);
            const chipX = GUTTER_X;
            const chipY = CHIP_START_Y + i * (CHIP_H + CHIP_GAP);
            const isSelected = selectedSystemId === s.id;
            const hasEvent = filters.showEvents && eventSystemIds.has(s.id);
            return (
              <g
                key={s.id}
                className="offmap-chip-group system"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect({ kind: 'system', id: s.id });
                }}
              >
                {hasEvent && (
                  <rect
                    className="event-ring"
                    x={chipX - 3}
                    y={chipY - 3}
                    width={CHIP_W + 6}
                    height={CHIP_H + 6}
                    rx={8}
                  />
                )}
                <rect
                  className={`offmap-chip ${isSelected ? 'offmap-chip-selected' : ''}`}
                  x={chipX}
                  y={chipY}
                  width={CHIP_W}
                  height={CHIP_H}
                  rx={5}
                />
                <circle
                  className={`system-dot system-${s.type} ${isSelected ? 'system-selected' : ''}`}
                  cx={chipX + CHIP_DOT_CX}
                  cy={center.y}
                  r={4}
                />
                {filters.showLabels && (
                  <text
                    className="offmap-chip-label"
                    x={chipX + CHIP_LABEL_X}
                    y={center.y}
                  >
                    {s.name}
                  </text>
                )}
                <title>{s.name} (off-map)</title>
              </g>
            );
          })}
          {renderBobMarkers(offmapMarkers, true)}
        </g>
      )}
    </svg>
  );
}
