import type { MapFilters, TimelineEvent, TimePoint } from '../types';

interface TimelineSliderProps {
  points: TimePoint[];
  index: number;
  onIndexChange: (index: number) => void;
  playing: boolean;
  onPlayToggle: () => void;
  filters: MapFilters;
  onFiltersChange: (filters: MapFilters) => void;
  eventsAtPoint: TimelineEvent[];
}

export function TimelineSlider({
  points,
  index,
  onIndexChange,
  playing,
  onPlayToggle,
  filters,
  onFiltersChange,
  eventsAtPoint,
}: TimelineSliderProps) {
  const point = points[index];
  if (!point) return null;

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
          {eventsAtPoint.map((e) => e.description).join(' ') || '—'}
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
        </div>
      </div>
    </header>
  );
}
