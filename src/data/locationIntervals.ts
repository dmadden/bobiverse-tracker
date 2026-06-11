import type { LocationInterval } from '../types';

// Seed data: where each Bob is over Book 1. Intervals use inclusive `from`;
// `to: null` means open-ended. At a shared boundary point the later interval
// wins (latest `from` ≤ selected point is chosen).
export const locationIntervals: LocationInterval[] = [
  // --- Bob (original) ---
  {
    bobId: 'bob',
    from: { year: 2133, book: 1, chapter: 2 },
    to: { year: 2133, month: 'Sep', book: 1, chapter: 8 },
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bob',
    from: { year: 2133, month: 'Sep', book: 1, chapter: 8 },
    to: { year: 2144, book: 1, chapter: 14 },
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: 'epsilon-eridani',
  },
  {
    bobId: 'bob',
    from: { year: 2144, book: 1, chapter: 14 },
    to: { year: 2145, book: 1, chapter: 20 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bob',
    from: { year: 2145, book: 1, chapter: 20 },
    to: { year: 2165, book: 1, chapter: 44 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'delta-eridani',
  },
  {
    bobId: 'bob',
    from: { year: 2165, book: 1, chapter: 44 },
    to: null,
    status: 'stationed',
    locationId: 'delta-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Riker ---
  {
    bobId: 'riker',
    from: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
    to: { year: 2145, book: 1, chapter: 19 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'riker',
    from: { year: 2145, book: 1, chapter: 19 },
    to: { year: 2157, book: 1, chapter: 28 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'sol',
  },
  {
    bobId: 'riker',
    from: { year: 2157, book: 1, chapter: 28 },
    to: null,
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },

  // --- Bill ---
  {
    bobId: 'bill',
    from: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Milo ---
  {
    bobId: 'milo',
    from: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
    to: { year: 2145, book: 1, chapter: 20 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'milo',
    from: { year: 2145, book: 1, chapter: 20 },
    to: { year: 2158, book: 1, chapter: 30 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'omicron2-eridani',
  },
  {
    bobId: 'milo',
    from: { year: 2158, book: 1, chapter: 30 },
    to: null,
    status: 'stationed',
    locationId: 'omicron2-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Mario ---
  {
    bobId: 'mario',
    from: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
    to: { year: 2145, book: 1, chapter: 20 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'mario',
    from: { year: 2145, book: 1, chapter: 20 },
    to: { year: 2169, book: 1, chapter: 50 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'beta-hydri',
  },
  {
    bobId: 'mario',
    from: { year: 2169, book: 1, chapter: 50 },
    to: null,
    status: 'stationed',
    locationId: 'beta-hydri',
    originId: null,
    destinationId: null,
  },

  // --- Garfield ---
  {
    bobId: 'garfield',
    from: { year: 2158, book: 1, chapter: 32 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Calvin ---
  {
    bobId: 'calvin',
    from: { year: 2163, book: 1, chapter: 40 },
    to: { year: 2165, book: 1, chapter: 42 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'calvin',
    from: { year: 2165, book: 1, chapter: 42 },
    to: { year: 2178, book: 1, chapter: 58 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'alpha-centauri',
  },
  {
    bobId: 'calvin',
    from: { year: 2178, book: 1, chapter: 58 },
    to: null,
    status: 'stationed',
    locationId: 'alpha-centauri',
    originId: null,
    destinationId: null,
  },

  // --- Goku ---
  {
    bobId: 'goku',
    from: { year: 2163, book: 1, chapter: 40 },
    to: { year: 2165, book: 1, chapter: 42 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'goku',
    from: { year: 2165, book: 1, chapter: 42 },
    to: { year: 2178, book: 1, chapter: 58 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'alpha-centauri',
  },
  {
    bobId: 'goku',
    from: { year: 2178, book: 1, chapter: 58 },
    to: null,
    status: 'stationed',
    locationId: 'alpha-centauri',
    originId: null,
    destinationId: null,
  },

  // --- Linus ---
  {
    bobId: 'linus',
    from: { year: 2163, book: 1, chapter: 40 },
    to: { year: 2165, book: 1, chapter: 42 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'linus',
    from: { year: 2165, book: 1, chapter: 42 },
    to: { year: 2175, book: 1, chapter: 56 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'epsilon-indi',
  },
  {
    bobId: 'linus',
    from: { year: 2175, book: 1, chapter: 56 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-indi',
    originId: null,
    destinationId: null,
  },
];
