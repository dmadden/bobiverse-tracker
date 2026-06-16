import type { ResolvedBobLocation } from '../types';

export function describeLocation(
  r: ResolvedBobLocation | undefined,
  systemName: (id: string | null) => string,
): string {
  if (!r || !r.exists) return 'Does not exist yet';
  if (r.status === 'stationed') return `Stationed at ${systemName(r.locationId)}`;
  if (r.status === 'in-flight') {
    const progress = r.progress !== null ? ` (${Math.round(r.progress * 100)}%)` : '';
    return `In flight: ${systemName(r.originId)} → ${systemName(r.destinationId)}${progress}`;
  }
  if (r.status === 'destroyed') return `Destroyed at ${systemName(r.locationId)}`;
  return 'Unknown / off-map';
}
