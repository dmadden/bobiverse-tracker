import type { Bob } from '../types';

export function isBob(entity: Bob): boolean {
  return entity.kind === 'bob';
}
