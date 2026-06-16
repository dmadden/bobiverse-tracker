import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { GalaxyMap } from './components/GalaxyMap';
import { TimelineSlider } from './components/TimelineSlider';
import { InfoPanel } from './components/InfoPanel';
import { CloneTree } from './components/CloneTree';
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
import { nameAtPoint } from './utils/entities';
import { parseState, serializeState } from './utils/urlState';
import type { MapFilters, Selection, TimePoint } from './types';
import './App.css';

const PLAY_INTERVAL_MS = 1200;
const MAX_BOOK_STORAGE_KEY = 'bobiverse-max-book';

const seededBooks = [...new Set(timelineEvents.map((e) => e.book))].sort((a, b) => a - b);
const DEFAULT_MAX_BOOK = 2;

function loadMaxBook(): number {
  if (typeof localStorage === 'undefined') return DEFAULT_MAX_BOOK;
  const stored = Number(localStorage.getItem(MAX_BOOK_STORAGE_KEY));
  return seededBooks.includes(stored) ? stored : DEFAULT_MAX_BOOK;
}

interface InitialAppState {
  maxBook: number;
  point: TimePoint;
  selection: Selection;
}

function loadInitialState(): InitialAppState {
  const fallbackMaxBook = loadMaxBook();
  const fallbackPoints = sortTimelinePoints(timelineEvents.filter((e) => e.book <= fallbackMaxBook));

  if (typeof window === 'undefined') {
    return { maxBook: fallbackMaxBook, point: fallbackPoints[0], selection: null };
  }

  const hash = window.location.hash.replace(/^#/, '');
  const parsed = parseState(hash);

  if (!parsed) {
    return { maxBook: fallbackMaxBook, point: fallbackPoints[0], selection: null };
  }

  const maxBook =
    parsed.maxBook !== undefined && seededBooks.includes(parsed.maxBook)
      ? parsed.maxBook
      : fallbackMaxBook;

  const points = sortTimelinePoints(timelineEvents.filter((e) => e.book <= maxBook));
  const point =
    parsed.book !== undefined && parsed.chapter !== undefined
      ? pointForBookChapter(points, parsed.book, parsed.chapter, parsed.part)
      : points[0];

  const sel = parsed.selection ?? null;
  const visibleBobIds = new Set(
    bobs.filter((b) => b.firstAppears.book <= maxBook).map((b) => b.id),
  );
  const visibleSystemIds = new Set(
    starSystems.filter((s) => (s.firstBook ?? 1) <= maxBook).map((s) => s.id),
  );
  const selection: Selection =
    sel === null
      ? null
      : sel.kind === 'bob' && visibleBobIds.has(sel.id)
        ? sel
        : sel.kind === 'system' && visibleSystemIds.has(sel.id)
          ? sel
          : null;

  return { maxBook, point, selection };
}

export default function App() {
  const initialState = useMemo(() => loadInitialState(), []);
  const [maxBook, setMaxBook] = useState(() => initialState.maxBook);
  const [playing, setPlaying] = useState(false);
  const [selection, setSelection] = useState<Selection>(() => initialState.selection);
  const [rightView, setRightView] = useState<'info' | 'tree'>('info');
  const [filters, setFilters] = useState<MapFilters>({
    showTravelPaths: true,
    lineageOnly: false,
    showLabels: true,
    showEvents: true,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [follow, setFollow] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const visibleEvents = useMemo(
    () => timelineEvents.filter((e) => e.book <= maxBook),
    [maxBook],
  );
  const visibleBobs = useMemo(
    () => bobs.filter((b) => b.firstAppears.book <= maxBook),
    [maxBook],
  );
  const visibleSystems = useMemo(
    () => starSystems.filter((s) => (s.firstBook ?? 1) <= maxBook),
    [maxBook],
  );
  const timelinePoints = useMemo(() => sortTimelinePoints(visibleEvents), [visibleEvents]);

  const [point, setPoint] = useState<TimePoint>(() => initialState.point);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const state = {
      book: point.book,
      part: point.part,
      chapter: point.chapter,
      maxBook,
      selection,
    };
    history.replaceState(null, '', '#' + serializeState(state));
  }, [point, maxBook, selection]);

  const handleMaxBookChange = (book: number) => {
    setMaxBook(book);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(MAX_BOOK_STORAGE_KEY, String(book));
    }
    const allowed = sortTimelinePoints(timelineEvents.filter((e) => e.book <= book));
    const last = allowed[allowed.length - 1];
    if (compareTimePoints(point, last) > 0) setPoint(last);
    if (selection !== null) {
      const visibleBobIds = new Set(bobs.filter((b) => b.firstAppears.book <= book).map((b) => b.id));
      const visibleSystemIds = new Set(starSystems.filter((s) => (s.firstBook ?? 1) <= book).map((s) => s.id));
      if (
        (selection.kind === 'bob' && !visibleBobIds.has(selection.id)) ||
        (selection.kind === 'system' && !visibleSystemIds.has(selection.id))
      ) {
        handleSelect(null);
      }
    }
  };

  const pointIndex = latestPointIndexAtOrBefore(timelinePoints, point);

  const pointRef = useRef(point);
  useLayoutEffect(() => {
    pointRef.current = point;
  });

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const i = latestPointIndexAtOrBefore(timelinePoints, pointRef.current);
      if (i >= timelinePoints.length - 1) {
        setPlaying(false);
      } else {
        setPoint(timelinePoints[i + 1]);
      }
    }, PLAY_INTERVAL_MS);
    return () => clearInterval(id);
  }, [playing, timelinePoints]);

  const resolved = useMemo(
    () => resolveBobLocations(visibleBobs, locationIntervals, point),
    [visibleBobs, point],
  );

  const pastEvents = useMemo(() => eventsUpTo(visibleEvents, point), [visibleEvents, point]);

  const eventsAtPoint = useMemo(
    () => visibleEvents.filter((e) => compareTimePoints(e, point) === 0),
    [visibleEvents, point],
  );

  const lineageIds = useMemo(() => {
    if (selection?.kind !== 'bob') return null;
    return new Set(lineageOf(selection.id, visibleBobs));
  }, [selection, visibleBobs]);

  // Names track the current chapter (bounded by the spoiler cap), so aliases
  // like Riker->Will appear at the story moment, not the spoiler ceiling.
  const aliasBook = Math.min(point.book, maxBook);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return visibleBobs.filter((b) =>
      nameAtPoint(b, aliasBook).toLowerCase().includes(q),
    );
  }, [searchQuery, visibleBobs, aliasBook]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const [focusNonce, setFocusNonce] = useState(0);

  const handleSelect = useCallback((next: Selection) => {
    if (next?.kind !== 'bob') setFollow(false);
    setSelection(next);
  }, []);

  const handleTreeSelect = (sel: Selection) => {
    handleSelect(sel);
    setFocusNonce((n) => n + 1);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLElement &&
        ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
      )
        return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setPoint((current) => {
          const i = latestPointIndexAtOrBefore(timelinePoints, current);
          return timelinePoints[Math.max(0, i - 1)];
        });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setPoint((current) => {
          const i = latestPointIndexAtOrBefore(timelinePoints, current);
          return timelinePoints[Math.min(timelinePoints.length - 1, i + 1)];
        });
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'Escape') {
        handleSelect(null);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [timelinePoints, handleSelect]);

  const bobSelected = selection?.kind === 'bob';

  // The follow camera pans the zoomed map, so it only works for Bobs that have
  // an on-map position — off-map (gutter) and unknown Bobs aren't followable.
  const offmapSystemIds = useMemo(
    () => new Set(starSystems.filter((s) => s.region === 'offmap').map((s) => s.id)),
    [],
  );
  const selectedResolved = bobSelected
    ? resolved.find((r) => r.bobId === selection.id)
    : undefined;
  const canFollow =
    !!selectedResolved &&
    ((selectedResolved.status === 'stationed' &&
      selectedResolved.locationId !== null &&
      !offmapSystemIds.has(selectedResolved.locationId)) ||
      (selectedResolved.status === 'in-flight' &&
        selectedResolved.originId !== null &&
        selectedResolved.destinationId !== null &&
        !offmapSystemIds.has(selectedResolved.originId) &&
        !offmapSystemIds.has(selectedResolved.destinationId)));

  return (
    <div className="app">
      <TimelineSlider
        points={timelinePoints}
        point={point}
        index={pointIndex}
        onIndexChange={(i) => setPoint(timelinePoints[i])}
        onJump={(book, chapter, part) =>
          setPoint(pointForBookChapter(timelinePoints, book, chapter, part))
        }
        onYearJump={(year) =>
          setPoint(
            timelinePoints[
              latestPointIndexAtOrBefore(timelinePoints, {
                year,
                month: 'Dec',
                book: Number.MAX_SAFE_INTEGER,
                chapter: Number.MAX_SAFE_INTEGER,
              })
            ],
          )
        }
        playing={playing}
        onPlayToggle={() => setPlaying((p) => !p)}
        filters={filters}
        onFiltersChange={setFilters}
        eventsAtPoint={eventsAtPoint}
        events={visibleEvents}
        seededBooks={seededBooks}
        maxBook={maxBook}
        onMaxBookChange={handleMaxBookChange}
      />
      <main className="main">
        <GalaxyMap
          systems={visibleSystems}
          bobs={visibleBobs}
          resolved={resolved}
          eventsAtPoint={eventsAtPoint}
          filters={filters}
          selection={selection}
          lineageIds={lineageIds}
          onSelect={handleSelect}
          maxBook={maxBook}
          point={point}
          intervals={locationIntervals}
          follow={follow}
          focusNonce={focusNonce}
        />
        <div className="right-panel">
          <div className="search-follow-bar" ref={searchRef}>
            <div className="search-box">
              <input
                className="search-input"
                type="text"
                placeholder="Search Bobs…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchResults.length > 0 && (
                <ul className="search-results">
                  {searchResults.map((b) => (
                    <li key={b.id}>
                      <button
                        className="search-result-btn"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelect({ kind: 'bob', id: b.id });
                          setSearchQuery('');
                        }}
                      >
                        {nameAtPoint(b, aliasBook)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button
              className={`follow-btn${follow ? ' follow-btn-active' : ''}`}
              disabled={!canFollow}
              onClick={() => setFollow((f) => !f)}
              title={
                !bobSelected
                  ? 'Select a Bob to follow'
                  : canFollow
                    ? 'Follow selected Bob'
                    : 'Selected Bob is off-map'
              }
              aria-pressed={follow}
            >
              Follow
            </button>
          </div>
          <div className="panel-toggle" role="tablist">
            <button
              className={`panel-toggle-btn${rightView === 'info' ? ' panel-toggle-btn-active' : ''}`}
              onClick={() => setRightView('info')}
              role="tab"
              aria-selected={rightView === 'info'}
            >
              Details
            </button>
            <button
              className={`panel-toggle-btn${rightView === 'tree' ? ' panel-toggle-btn-active' : ''}`}
              onClick={() => setRightView('tree')}
              role="tab"
              aria-selected={rightView === 'tree'}
            >
              Family tree
            </button>
          </div>
          {rightView === 'info' ? (
            <InfoPanel
              selection={selection}
              bobs={visibleBobs}
              systems={visibleSystems}
              resolved={resolved}
              eventsUpToPoint={pastEvents}
              onSelect={handleSelect}
              maxBook={maxBook}
              point={point}
            />
          ) : (
            <CloneTree
              bobs={visibleBobs}
              maxBook={maxBook}
              selectedId={selection?.kind === 'bob' ? selection.id : null}
              onSelect={handleTreeSelect}
              resolved={resolved}
              systems={visibleSystems}
              onOpenDetails={() => setRightView('info')}
              point={point}
            />
          )}
        </div>
      </main>
    </div>
  );
}
