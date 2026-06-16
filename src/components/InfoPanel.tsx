import type { ReactNode } from 'react';
import { kindLabel, nameAtPoint } from '../utils/entities';
import type {
  Bob,
  ResolvedBobLocation,
  Selection,
  StarSystem,
  TimelineEvent,
} from '../types';

interface InfoPanelProps {
  selection: Selection;
  bobs: Bob[];
  systems: StarSystem[];
  resolved: ResolvedBobLocation[];
  eventsUpToPoint: TimelineEvent[];
  onSelect: (selection: Selection) => void;
  maxBook: number;
}

export function InfoPanel({
  selection,
  bobs,
  systems,
  resolved,
  eventsUpToPoint,
  onSelect,
  maxBook,
}: InfoPanelProps) {
  const bobById = new Map(bobs.map((b) => [b.id, b]));
  const systemById = new Map(systems.map((s) => [s.id, s]));
  const resolvedById = new Map(resolved.map((r) => [r.bobId, r]));

  const systemName = (id: string | null) =>
    id !== null ? (systemById.get(id)?.name ?? id) : '?';

  const statusText = (r: ResolvedBobLocation | undefined): string => {
    if (!r || !r.exists) return 'Does not exist yet';
    if (r.status === 'stationed') return `Stationed at ${systemName(r.locationId)}`;
    if (r.status === 'in-flight') {
      const progress =
        r.progress !== null ? ` (${Math.round(r.progress * 100)}%)` : '';
      return `In flight: ${systemName(r.originId)} → ${systemName(r.destinationId)}${progress}`;
    }
    if (r.status === 'destroyed') return `Destroyed at ${systemName(r.locationId)}`;
    return 'Unknown / off-map';
  };

  const unknownBobs = resolved.filter((r) => r.exists && r.status === 'unknown');
  const destroyedBobs = resolved.filter((r) => r.exists && r.status === 'destroyed');

  let body: ReactNode;
  if (selection?.kind === 'bob') {
    const bob = bobById.get(selection.id);
    const r = resolvedById.get(selection.id);
    const parent = bob?.parentId != null ? bobById.get(bob.parentId) : null;
    const bobEvents = eventsUpToPoint.filter((e) => e.bobIds.includes(selection.id));
    const heading = (b: Bob) => {
      const displayName = nameAtPoint(b, maxBook);
      return displayName !== b.name ? `${displayName} (formerly ${b.name})` : displayName;
    };
    body = bob ? (
      <>
        <h2>{heading(bob)}</h2>
        <dl>
          <dt>Parent</dt>
          <dd>
            {parent ? (
              <button className="link" onClick={() => onSelect({ kind: 'bob', id: parent.id })}>
                {nameAtPoint(parent, maxBook)}
              </button>
            ) : bob.generation === 0 ? (
              'None (original)'
            ) : (
              'Unknown'
            )}
          </dd>
          <dt>Type</dt>
          <dd>{kindLabel(bob.kind)}</dd>
          <dt>Generation</dt>
          <dd>{bob.generation ?? 'Unknown'}</dd>
          <dt>Status</dt>
          <dd>{statusText(r)}</dd>
        </dl>
        <h3>Events so far</h3>
        {bobEvents.length === 0 ? (
          <p className="muted">No events yet.</p>
        ) : (
          <ul className="event-list">
            {bobEvents.map((e) => (
              <li key={e.id}>
                <span className="event-when">
                  {e.year} · B{e.book}
                  {e.part ? `.${e.part}` : ''} Ch{e.chapter}
                </span>
                <span className={`event-type event-type-${e.type}`}>{e.type}</span>
                <p>{e.description}</p>
              </li>
            ))}
          </ul>
        )}
      </>
    ) : null;
  } else if (selection?.kind === 'system') {
    const system = systemById.get(selection.id);
    const present = resolved.filter(
      (r) => r.exists && r.status === 'stationed' && r.locationId === selection.id,
    );
    body = system ? (
      <>
        <h2>{system.name}</h2>
        <dl>
          <dt>Type</dt>
          <dd>{system.type}</dd>
          <dt>Coordinates</dt>
          <dd>
            ({system.x}, {system.y}) ly
          </dd>
        </dl>
        <h3>Bobs here now</h3>
        {present.length === 0 ? (
          <p className="muted">No Bobs at this system right now.</p>
        ) : (
          <ul className="bob-list">
            {present.map((r) => {
              const b = bobById.get(r.bobId);
              return (
                <li key={r.bobId}>
                  <button className="link" onClick={() => onSelect({ kind: 'bob', id: r.bobId })}>
                    {b ? nameAtPoint(b, maxBook) : r.bobId}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </>
    ) : null;
  } else {
    body = (
      <p className="muted">
        Click a Bob or a star system on the map to see details. Use the slider above to move
        through the story.
      </p>
    );
  }

  return (
    <aside className="info-panel">
      {body}
      {unknownBobs.length > 0 && (
        <div className="unknown-list">
          <h3>Unknown / Off-map</h3>
          <ul className="bob-list">
            {unknownBobs.map((r) => {
              const b = bobById.get(r.bobId);
              return (
                <li key={r.bobId}>
                  <button className="link" onClick={() => onSelect({ kind: 'bob', id: r.bobId })}>
                    {b ? nameAtPoint(b, maxBook) : r.bobId}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {destroyedBobs.length > 0 && (
        <div className="unknown-list">
          <h3>Destroyed</h3>
          <ul className="bob-list">
            {destroyedBobs.map((r) => {
              const b = bobById.get(r.bobId);
              return (
                <li key={r.bobId}>
                  <button className="link" onClick={() => onSelect({ kind: 'bob', id: r.bobId })}>
                    {b ? nameAtPoint(b, maxBook) : r.bobId}
                  </button>{' '}
                  <span className="muted">({systemName(r.locationId)})</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
