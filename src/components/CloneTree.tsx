import { kindLabel, nameAtPoint } from '../utils/entities';
import { buildCloneTree } from '../utils/cloneTree';
import type { CloneTreeNode } from '../utils/cloneTree';
import type { Bob } from '../types';

interface CloneTreeProps {
  bobs: Bob[];
  maxBook: number;
  selectedId: string | null;
  onSelect: (sel: { kind: 'bob'; id: string }) => void;
}

interface NodeProps {
  node: CloneTreeNode;
  maxBook: number;
  selectedId: string | null;
  onSelect: (sel: { kind: 'bob'; id: string }) => void;
}

function TreeNode({ node, maxBook, selectedId, onSelect }: NodeProps) {
  const { bob, children } = node;
  const displayName = nameAtPoint(bob, maxBook);
  const isSelected = bob.id === selectedId;

  return (
    <li className="clone-tree-item">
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
      {children.length > 0 && (
        <ul className="clone-tree-children">
          {children.map((child) => (
            <TreeNode
              key={child.bob.id}
              node={child}
              maxBook={maxBook}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function CloneTree({ bobs, maxBook, selectedId, onSelect }: CloneTreeProps) {
  const forest = buildCloneTree(bobs);

  if (forest.length === 0) {
    return (
      <div className="clone-tree">
        <p className="muted">No entities to display.</p>
      </div>
    );
  }

  return (
    <div className="clone-tree">
      <ul className="clone-tree-root">
        {forest.map((node) => (
          <TreeNode
            key={node.bob.id}
            node={node}
            maxBook={maxBook}
            selectedId={selectedId}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </div>
  );
}
