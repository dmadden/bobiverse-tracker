import { useMemo } from 'react';
import type { MapFilters, TimelineEvent, TimePoint } from '../types';

interface TimelineSliderProps {
  points: TimePoint[];
  point: TimePoint;
  index: number;
  onIndexChange: (index: number) => void;
  onJump: (book: number, chapter: number) => void;
  playing: boolean;
  onPlayToggle: () => void;
  filters: MapFilters;
  onFiltersChange: (filters: MapFilters) => void;
  eventsAtPoint: TimelineEvent[];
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
  playing,
  onPlayToggle,
  filters,
  onFiltersChange,
  eventsAtPoint,
  seededBooks,
  maxBook,
  onMaxBookChange,
}: TimelineSliderProps) {
  const books = useMemo(() => [...new Set(points.map((p) => p.book))].sort((a, b) => a - b), [points]);

  const maxChapter = useMemo(() => {
    const chapters = points.filter((p) => p.book === point.book).map((p) => p.chapter);
    return Math.max(...chapters, point.chapter);
  }, [points, point.book, point.chapter]);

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
        >
          ◀
        </button>
        <button className="timeline-btn timeline-play" onClick={onPlayToggle} title="Play / pause">
          {playing ? '⏸' : '▶'}
        </button>
        <button
          className="timeline-btn"
          onClick={() => onIndexChange(Math.min(points.length - 1, index + 1))}
          disabled={index === points.length - 1}
          title="Next chapter"
        >
          ▶
        </button>
        <input
          className="timeline-range"
          type="range"
          min={0}
          max={points.length - 1}
          value={index}
          onChange={(e) => onIndexChange(Number(e.target.value))}
        />
        <div className="timeline-jump" title="Jump to a specific book and chapter">
          <label className="timeline-jump-field">
            <span>Book</span>
            <select
              value={point.book}
              onChange={(e) => onJump(Number(e.target.value), 1)}
            >
              {books.map((b) => (
                <option key={b} value={b}>
                  {b}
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
                if (Number.isFinite(chapter) && chapter >= 1) onJump(point.book, chapter);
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
            Book {point.book} · Ch {point.chapter}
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
