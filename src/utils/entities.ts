import type { Bob, EntityKind } from '../types';

const KIND_LABELS: Record<EntityKind, string> = {
  bob: 'Bob',
  human: 'Human',
  alien: 'Alien',
};

export function isBob(entity: Bob): boolean {
  return entity.kind === 'bob';
}

export function kindLabel(kind: EntityKind): string {
  return KIND_LABELS[kind];
}

export function nameAtPoint(entity: Bob, maxBook: number): string {
  if (!entity.aliases || entity.aliases.length === 0) return entity.name;
  let best: { name: string; fromBook: number } | null = null;
  for (const alias of entity.aliases) {
    if (alias.fromBook <= maxBook) {
      if (best === null || alias.fromBook > best.fromBook) {
        best = alias;
      }
    }
  }
  return best !== null ? best.name : entity.name;
}
