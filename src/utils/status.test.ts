import { describe, it, expect } from 'vitest';
import { describeLocation } from './status';
import type { ResolvedBobLocation } from '../types';

const sysName = (id: string | null) => id ?? '?';

function makeResolved(overrides: Partial<ResolvedBobLocation>): ResolvedBobLocation {
  return {
    bobId: 'bob1',
    status: 'stationed',
    locationId: null,
    originId: null,
    destinationId: null,
    progress: null,
    exists: true,
    ...overrides,
  };
}

describe('describeLocation', () => {
  it('returns does-not-exist when r is undefined', () => {
    expect(describeLocation(undefined, sysName)).toBe('Does not exist yet');
  });

  it('returns does-not-exist when exists is false', () => {
    expect(describeLocation(makeResolved({ exists: false }), sysName)).toBe('Does not exist yet');
  });

  it('returns stationed message', () => {
    const r = makeResolved({ status: 'stationed', locationId: 'sol' });
    expect(describeLocation(r, sysName)).toBe('Stationed at sol');
  });

  it('returns in-flight with progress', () => {
    const r = makeResolved({
      status: 'in-flight',
      originId: 'sol',
      destinationId: 'epsilon-eridani',
      progress: 0.42,
    });
    expect(describeLocation(r, sysName)).toBe('In flight: sol → epsilon-eridani (42%)');
  });

  it('returns in-flight without progress when progress is null', () => {
    const r = makeResolved({
      status: 'in-flight',
      originId: 'sol',
      destinationId: 'tau-ceti',
      progress: null,
    });
    expect(describeLocation(r, sysName)).toBe('In flight: sol → tau-ceti');
  });

  it('returns destroyed message', () => {
    const r = makeResolved({ status: 'destroyed', locationId: 'vulcan' });
    expect(describeLocation(r, sysName)).toBe('Destroyed at vulcan');
  });

  it('returns unknown for unknown status', () => {
    const r = makeResolved({ status: 'unknown' });
    expect(describeLocation(r, sysName)).toBe('Unknown / off-map');
  });
});
