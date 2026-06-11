import { useEffect, useMemo, useState } from 'react';
import { GalaxyMap } from './components/GalaxyMap';
import { TimelineSlider } from './components/TimelineSlider';
import { InfoPanel } from './components/InfoPanel';
import { bobs } from './data/bobs';
import { starSystems } from './data/starSystems';
import { timelineEvents } from './data/timelineEvents';
import { locationIntervals } from './data/locationIntervals';
import {
  compareTimePoints,
  eventsUpTo,
  latestPointIndexAtOrBefore,
  lineageOf,
  pointForBookChapter,
  sortTimelinePoints,
} from './utils/timeline';
import { resolveBobLocations } from './utils/interpolation';
import type { MapFilters, Selection, TimePoint } from './types';
import './App.css';

const PLAY_INTERVAL_MS = 1200;

const timelinePoints = sortTimelinePoints(timelineEvents);

export default function App() {
  const [point, setPoint] = useState<TimePoint>(timelinePoints[0]);
  const [playing, setPlaying] = useState(false);
  const [selection, setSelection] = useState<Selection>(null);
  const [filters, setFilters] = useState<MapFilters>({
    showTravelPaths: true,
    lineageOnly: false,
    showLabels: true,
    showEvents: true,
  });

  const pointIndex = latestPointIndexAtOrBefore(timelinePoints, point);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setPoint((p) => {
        const i = latestPointIndexAtOrBefore(timelinePoints, p);
        if (i >= timelinePoints.length - 1) {
          setPlaying(false);
          return p;
        }
        return timelinePoints[i + 1];
      });
    }, PLAY_INTERVAL_MS);
    return () => clearInterval(id);
  }, [playing]);

  const resolved = useMemo(
    () => resolveBobLocations(bobs, locationIntervals, point),
    [point],
  );

  const pastEvents = useMemo(() => eventsUpTo(timelineEvents, point), [point]);

  const eventsAtPoint = useMemo(
    () => timelineEvents.filter((e) => compareTimePoints(e, point) === 0),
    [point],
  );

  const lineageIds = useMemo(() => {
    if (selection?.kind !== 'bob') return null;
    return new Set(lineageOf(selection.id, bobs));
  }, [selection]);

  return (
    <div className="app">
      <TimelineSlider
        points={timelinePoints}
        point={point}
        index={pointIndex}
        onIndexChange={(i) => setPoint(timelinePoints[i])}
        onJump={(book, chapter) => setPoint(pointForBookChapter(timelinePoints, book, chapter))}
        playing={playing}
        onPlayToggle={() => setPlaying((p) => !p)}
        filters={filters}
        onFiltersChange={setFilters}
        eventsAtPoint={eventsAtPoint}
      />
      <main className="main">
        <GalaxyMap
          systems={starSystems}
          bobs={bobs}
          resolved={resolved}
          eventsAtPoint={eventsAtPoint}
          filters={filters}
          selection={selection}
          lineageIds={lineageIds}
          onSelect={setSelection}
        />
        <InfoPanel
          selection={selection}
          bobs={bobs}
          systems={starSystems}
          resolved={resolved}
          eventsUpToPoint={pastEvents}
          onSelect={setSelection}
        />
      </main>
    </div>
  );
}
