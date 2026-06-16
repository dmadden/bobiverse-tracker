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
