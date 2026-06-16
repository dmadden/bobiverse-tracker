import { useMemo } from 'react';
import type { MapFilters, TimelineEvent, TimePoint } from '../types';
import { primaryTypeForPoints } from '../utils/density';

interface TimelineSliderProps {
  points: TimePoint[];
  point: TimePoint;
  index: number;
  onIndexChange: (index: number) => void;
  onJump: (book: number, chapter: number, part?: number) => void;
  onYearJump: (year: number) => void;
  playing: boolean;
  onPlayToggle: () => void;
  filters: MapFilters;
  onFiltersChange: (filters: MapFilters) => void;
  eventsAtPoint: TimelineEvent[];
  events: TimelineEvent[];
  seededBooks: number[];
  maxBook: number;
  onMaxBookChange: (book: number) => void;
}

export function TimelineSlider({
  points,
  point,
  index,
  onIndexChange,
  onJump,
  onYearJump,
  playing,
  onPlayToggle,
  filters,
  onFiltersChange,
  eventsAtPoint,
  events,
  seededBooks,
  maxBook,
  onMaxBookChange,
}: TimelineSliderProps) {
  const tickTypes = useMemo(() => primaryTypeForPoints(points, events), [points, events]);

  const bookOptions = useMemo(() => {
    const byKey = new Map<string, { book: number; part?: number }>();
    for (const p of points) {
      byKey.set(`${p.book}:${p.part ?? ''}`, { book: p.book, part: p.part });
    }
    return [...byKey.values()].sort(
      (a, b) => a.book - b.book || (a.part ?? 0) - (b.part ?? 0),
    );
  }, [points]);

  const maxChapter = useMemo(() => {
    const chapters = points
      .filter((p) => p.book === point.book && (p.part ?? 0) === (point.part ?? 0))
      .map((p) => p.chapter);
    return Math.max(...chapters, point.chapter);
  }, [points, point.book, point.part, point.chapter]);

  const bookLabel = (book: number, part?: number) => (part ? `${book} · Pt ${part}` : `${book}`);

  const toggle = (key: keyof MapFilters) =>
    onFiltersChange({ ...filters, [key]: !filters[key] });

  return (
    <header className="timeline">
      <div className="timeline-row">
        <button
          className="timeline-btn"
          onClick={() => onIndexChange(Math.max(0, index - 1))}
          disabled={index === 0}
          title="Previous chapter"
          aria-label="Previous chapter"
        >
          ⏮
        </button>
        <button
          className="timeline-btn timeline-play"
          onClick={onPlayToggle}
          title="Play / pause"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? '⏸' : '▶'}
        </button>
        <button
          className="timeline-btn"
          onClick={() => onIndexChange(Math.min(points.length - 1, index + 1))}
          disabled={index === points.length - 1}
          title="Next chapter"
          aria-label="Next chapter"
        >
          ⏭
        </button>
        <div className="timeline-track-wrap">
          <input
            className="timeline-range"
            type="range"
            min={0}
            max={points.length - 1}
            value={index}
            onChange={(e) => onIndexChange(Number(e.target.value))}
            aria-label="Timeline position"
          />
          <div className="timeline-density">
            {points.map((p, i) => {
              const type = tickTypes[i];
              const pct = points.length > 1 ? (i / (points.length - 1)) * 100 : 0;
              const partLabel = p.part ? ` Pt ${p.part}` : '';
              const label = `Book ${p.book}${partLabel} Ch ${p.chapter}`;
              const classes = [
                'density-tick',
                type ? `density-tick-${type}` : '',
                i === index ? 'density-tick-active' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={`${p.book}:${p.part ?? 0}:${p.chapter}`}
                  className={classes}
                  style={{ left: `${pct}%` }}
                  onClick={() => onIndexChange(i)}
                  title={label}
                  aria-label={label}
                />
              );
            })}
          </div>
        </div>
        <div className="timeline-jump" title="Jump to a specific year, or book and chapter">
          <label className="timeline-jump-field">
            <span>Year</span>
            <input
              type="number"
              value={point.year}
              onChange={(e) => {
                const year = Number(e.target.value);
                if (Number.isFinite(year)) onYearJump(year);
              }}
            />
          </label>
          <label className="timeline-jump-field">
            <span>Book</span>
            <select
              value={`${point.book}:${point.part ?? ''}`}
              onChange={(e) => {
                const [b, p] = e.target.value.split(':');
                onJump(Number(b), 1, p ? Number(p) : undefined);
              }}
            >
              {bookOptions.map(({ book, part }) => (
                <option key={`${book}:${part ?? ''}`} value={`${book}:${part ?? ''}`}>
                  {bookLabel(book, part)}
                </option>
              ))}
            </select>
          </label>
          <label className="timeline-jump-field">
            <span>Ch</span>
            <input
              type="number"
              min={1}
              max={maxChapter}
              value={point.chapter}
              onChange={(e) => {
                const chapter = Number(e.target.value);
                if (Number.isFinite(chapter) && chapter >= 1) {
                  onJump(point.book, chapter, point.part);
                }
              }}
            />
          </label>
        </div>
        <div className="timeline-point">
          <span className="timeline-year">
            {point.year}
            {point.month ? ` ${point.month}` : ''}
          </span>
          <span className="timeline-chapter">
            Book {bookLabel(point.book, point.part)} · Ch {point.chapter}
          </span>
        </div>
      </div>
      <div className="timeline-row timeline-meta">
        <p className="timeline-description">
          {eventsAtPoint.map((e) => e.description).join(' ') ||
            'No logged event at this chapter.'}
        </p>
        <div className="timeline-filters">
          <label>
            <input
              type="checkbox"
              checked={filters.showTravelPaths}
              onChange={() => toggle('showTravelPaths')}
            />
            Travel paths
          </label>
          <label>
            <input
              type="checkbox"
              checked={filters.lineageOnly}
              onChange={() => toggle('lineageOnly')}
            />
            Lineage only
          </label>
          <label>
            <input
              type="checkbox"
              checked={filters.showLabels}
              onChange={() => toggle('showLabels')}
            />
            Labels
          </label>
          <label>
            <input
              type="checkbox"
              checked={filters.showEvents}
              onChange={() => toggle('showEvents')}
            />
            Events
          </label>
          <label
            className="spoiler-cap"
            title="Hide all timeline content from books beyond this one"
          >
            Spoilers ≤ Book
            <select value={maxBook} onChange={(e) => onMaxBookChange(Number(e.target.value))}>
              {seededBooks.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </header>
  );
}
