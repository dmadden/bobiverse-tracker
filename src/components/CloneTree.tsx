import { useCallback, useMemo, useState } from 'react';
import { kindLabel, nameAtPoint } from '../utils/entities';
import { describeLocation } from '../utils/status';
import { buildCloneTree } from '../utils/cloneTree';
import type { CloneTreeNode } from '../utils/cloneTree';
import { compareTimePoints } from '../utils/timeline';
import type { Bob, ResolvedBobLocation, StarSystem, TimePoint } from '../types';

interface CloneTreeProps {
  bobs: Bob[];
  maxBook: number;
  selectedId: string | null;
  onSelect: (sel: { kind: 'bob'; id: string }) => void;
  resolved: ResolvedBobLocation[];
  systems: StarSystem[];
  onOpenDetails: () => void;
  point: TimePoint;
}

interface NodeProps {
  node: CloneTreeNode;
  aliasBook: number;
  selectedId: string | null;
  onSelect: (sel: { kind: 'bob'; id: string }) => void;
  collapsed: Set<string>;
  onToggle: (id: string) => void;
  resolvedById: Map<string, ResolvedBobLocation>;
  systemName: (id: string | null) => string;
  onOpenDetails: () => void;
}

function TreeNode({
  node,
  aliasBook,
  selectedId,
  onSelect,
  collapsed,
  onToggle,
  resolvedById,
  systemName,
  onOpenDetails,
}: NodeProps) {
  const { bob, children } = node;
  const displayName = nameAtPoint(bob, aliasBook);
  const isSelected = bob.id === selectedId;
  const isCollapsed = collapsed.has(bob.id);
  const hasChildren = children.length > 0;

  const status = describeLocation(resolvedById.get(bob.id), systemName);

  return (
    <li className="clone-tree-item">
      <div className="clone-tree-row">
        {hasChildren ? (
          <button
            className="tree-toggle"
            onClick={() => onToggle(bob.id)}
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? `Expand ${displayName}` : `Collapse ${displayName}`}
          >
            {isCollapsed ? '▸' : '▾'}
          </button>
        ) : (
          <span className="tree-toggle-spacer" aria-hidden="true" />
        )}
        <button
          className={`tree-node${isSelected ? ' tree-node-selected' : ''}`}
          onClick={() => onSelect({ kind: 'bob', id: bob.id })}
          aria-pressed={isSelected}
        >
          <span className="tree-node-name">{displayName}</span>
          {bob.generation !== null && (
            <span className="tree-node-meta muted"> gen {bob.generation}</span>
          )}
          {bob.kind !== 'bob' && (
            <span className="tree-node-kind">{kindLabel(bob.kind)}</span>
          )}
        </button>
      </div>
      {isSelected && (
        <div className="tree-card">
          <div className="tree-card-status">{status}</div>
          <button className="tree-card-link" onClick={onOpenDetails}>
            → open full details
          </button>
        </div>
      )}
      {hasChildren && !isCollapsed && (
        <ul className="clone-tree-children">
          {children.map((child) => (
            <TreeNode
              key={child.bob.id}
              node={child}
              aliasBook={aliasBook}
              selectedId={selectedId}
              onSelect={onSelect}
              collapsed={collapsed}
              onToggle={onToggle}
              resolvedById={resolvedById}
              systemName={systemName}
              onOpenDetails={onOpenDetails}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function CloneTree({
  bobs,
  maxBook,
  selectedId,
  onSelect,
  resolved,
  systems,
  onOpenDetails,
  point,
}: CloneTreeProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [onlyExisting, setOnlyExisting] = useState(false);
  const aliasBook = Math.min(point.book, maxBook);

  const filteredBobs = useMemo(
    () =>
      onlyExisting
        ? bobs.filter((b) => compareTimePoints(b.firstAppears, point) <= 0)
        : bobs,
    [bobs, onlyExisting, point],
  );

  const forest = useMemo(() => buildCloneTree(filteredBobs), [filteredBobs]);
  const resolvedById = useMemo(() => new Map(resolved.map((r) => [r.bobId, r])), [resolved]);
  const systemById = useMemo(() => new Map(systems.map((s) => [s.id, s])), [systems]);
  const systemName = useCallback(
    (id: string | null) => (id !== null ? (systemById.get(id)?.name ?? id) : '?'),
    [systemById],
  );

  const handleToggle = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filterControl = (
    <label
      className="tree-filter"
      title="Show only members created at or before the current timeline point"
    >
      <input
        type="checkbox"
        checked={onlyExisting}
        onChange={(e) => setOnlyExisting(e.target.checked)}
      />
      Only existing at this point
    </label>
  );

  if (forest.length === 0) {
    return (
      <div className="clone-tree">
        {filterControl}
        <p className="muted">No entities to display.</p>
      </div>
    );
  }

  return (
    <div className="clone-tree">
      {filterControl}
      <ul className="clone-tree-root">
        {forest.map((node) => (
          <TreeNode
            key={node.bob.id}
            node={node}
            aliasBook={aliasBook}
            selectedId={selectedId}
            onSelect={onSelect}
            collapsed={collapsed}
            onToggle={handleToggle}
            resolvedById={resolvedById}
            systemName={systemName}
            onOpenDetails={onOpenDetails}
          />
        ))}
      </ul>
    </div>
  );
}
