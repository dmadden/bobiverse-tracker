import type { Bob } from '../types';
import { compareTimePoints } from './timeline';

export interface CloneTreeNode {
  bob: Bob;
  children: CloneTreeNode[];
}

export function buildCloneTree(bobs: Bob[]): CloneTreeNode[] {
  const ids = new Set(bobs.map((b) => b.id));
  const childrenByParent = new Map<string, Bob[]>();

  for (const bob of bobs) {
    if (bob.parentId !== null && ids.has(bob.parentId)) {
      const siblings = childrenByParent.get(bob.parentId) ?? [];
      siblings.push(bob);
      childrenByParent.set(bob.parentId, siblings);
    }
  }

  const roots = bobs.filter((b) => b.parentId === null || !ids.has(b.parentId));

  const buildNode = (bob: Bob, visited: Set<string>): CloneTreeNode => {
    const children = (childrenByParent.get(bob.id) ?? [])
      .filter((c) => {
        if (visited.has(c.id)) return false;
        visited.add(c.id);
        return true;
      })
      .sort((a, b) => compareTimePoints(a.firstAppears, b.firstAppears))
      .map((c) => buildNode(c, visited));
    return { bob, children };
  };

  return roots.map((root) => {
    const visited = new Set([root.id]);
    return buildNode(root, visited);
  });
}
