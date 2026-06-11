import type { LocationInterval } from '../types';

// Where each Book 1 replicant is over time, derived from
// https://bobiverse.fandom.com/wiki/Timeline. Intervals use inclusive `from`;
// `to: null` means open-ended. At a shared boundary point the later interval
// wins. Gaps (e.g. Khan before chapter 60) resolve to "unknown" by design.
export const locationIntervals: LocationInterval[] = [
  // --- Bob (original; human/cryo at Sol from 2016, replicant from 2133) ---
  {
    bobId: 'bob',
    from: { year: 2016, month: 'Jul', book: 1, chapter: 1 },
    to: { year: 2133, month: 'Aug', book: 1, chapter: 12 },
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bob',
    from: { year: 2133, month: 'Aug', book: 1, chapter: 12 },
    to: { year: 2144, month: 'Aug', book: 1, chapter: 14 },
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: 'epsilon-eridani',
  },
  {
    bobId: 'bob',
    from: { year: 2144, month: 'Aug', book: 1, chapter: 14 },
    to: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bob',
    from: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
    to: { year: 2165, month: 'Apr', book: 1, chapter: 27 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'delta-eridani',
  },
  {
    bobId: 'bob',
    from: { year: 2165, month: 'Apr', book: 1, chapter: 27 },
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
    to: { year: 2145, month: 'Dec', book: 1, chapter: 20 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'riker',
    from: { year: 2145, month: 'Dec', book: 1, chapter: 20 },
    to: { year: 2157, month: 'Jan', book: 1, chapter: 21 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'sol',
  },
  {
    bobId: 'riker',
    from: { year: 2157, month: 'Jan', book: 1, chapter: 21 },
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

  // --- Milo (killed at 82 Eridani, chapter 46) ---
  {
    bobId: 'milo',
    from: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
    to: { year: 2152, month: 'Jul', book: 1, chapter: 19 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'omicron2-eridani',
  },
  {
    bobId: 'milo',
    from: { year: 2152, month: 'Jul', book: 1, chapter: 19 },
    to: { year: 2153, month: 'Feb', book: 1, chapter: 23 },
    status: 'stationed',
    locationId: 'omicron2-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'milo',
    from: { year: 2153, month: 'Feb', book: 1, chapter: 23 },
    to: { year: 2165, month: 'Aug', book: 1, chapter: 46 },
    status: 'in-flight',
    locationId: null,
    originId: 'omicron2-eridani',
    destinationId: '82-eridani',
  },
  {
    bobId: 'milo',
    from: { year: 2165, month: 'Aug', book: 1, chapter: 46 },
    to: null,
    status: 'destroyed',
    locationId: '82-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Mario (moves on from Beta Hydri without stopping; no arrival in Book 1) ---
  {
    bobId: 'mario',
    from: { year: 2145, month: 'Jul', book: 1, chapter: 17 },
    to: { year: 2169, month: 'Aug', book: 1, chapter: 57 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'beta-hydri',
  },
  {
    bobId: 'mario',
    from: { year: 2169, month: 'Aug', book: 1, chapter: 57 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'beta-hydri',
    destinationId: 'zeta-tucanae',
  },

  // --- Garfield ---
  {
    bobId: 'garfield',
    from: { year: 2145, month: 'Dec', book: 1, chapter: 20 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Homer ---
  {
    bobId: 'homer',
    from: { year: 2145, month: 'Dec', book: 1, chapter: 20 },
    to: { year: 2157, month: 'Jan', book: 1, chapter: 21 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'sol',
  },
  {
    bobId: 'homer',
    from: { year: 2157, month: 'Jan', book: 1, chapter: 21 },
    to: null,
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },

  // --- Calvin ---
  {
    bobId: 'calvin',
    from: { year: 2150, month: 'Sep', book: 1, chapter: 22 },
    to: { year: 2163, month: 'Nov', book: 1, chapter: 28 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'alpha-centauri',
  },
  {
    bobId: 'calvin',
    from: { year: 2163, month: 'Nov', book: 1, chapter: 28 },
    to: null,
    status: 'stationed',
    locationId: 'alpha-centauri',
    originId: null,
    destinationId: null,
  },

  // --- Goku ---
  {
    bobId: 'goku',
    from: { year: 2150, month: 'Sep', book: 1, chapter: 22 },
    to: { year: 2163, month: 'Nov', book: 1, chapter: 28 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'alpha-centauri',
  },
  {
    bobId: 'goku',
    from: { year: 2163, month: 'Nov', book: 1, chapter: 28 },
    to: null,
    status: 'stationed',
    locationId: 'alpha-centauri',
    originId: null,
    destinationId: null,
  },

  // --- Linus ---
  {
    bobId: 'linus',
    from: { year: 2150, month: 'Sep', book: 1, chapter: 22 },
    to: { year: 2165, month: 'Apr', book: 1, chapter: 40 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'epsilon-indi',
  },
  {
    bobId: 'linus',
    from: { year: 2165, month: 'Apr', book: 1, chapter: 40 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-indi',
    originId: null,
    destinationId: null,
  },

  // --- Charles ---
  {
    bobId: 'charles',
    from: { year: 2158, month: 'Jan', book: 1, chapter: 31 },
    to: null,
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },

  // --- Arthur (killed by a booby trap near Saturn, chapter 47) ---
  {
    bobId: 'arthur',
    from: { year: 2158, month: 'Jan', book: 1, chapter: 31 },
    to: { year: 2166, month: 'Jan', book: 1, chapter: 47 },
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'arthur',
    from: { year: 2166, month: 'Jan', book: 1, chapter: 47 },
    to: null,
    status: 'destroyed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },

  // --- Marvin ---
  {
    bobId: 'marvin',
    from: { year: 2165, month: 'Apr', book: 1, chapter: 30 },
    to: null,
    status: 'stationed',
    locationId: 'delta-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Luke (departs for Kappa Ceti; no arrival in Book 1) ---
  {
    bobId: 'luke',
    from: { year: 2165, month: 'Apr', book: 1, chapter: 30 },
    to: { year: 2165, month: 'Oct', book: 1, chapter: 39 },
    status: 'stationed',
    locationId: 'delta-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'luke',
    from: { year: 2165, month: 'Oct', book: 1, chapter: 39 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'delta-eridani',
    destinationId: 'kappa-ceti',
  },

  // --- Bender (departs for Gamma Leporis; no arrival in Book 1) ---
  {
    bobId: 'bender',
    from: { year: 2165, month: 'Apr', book: 1, chapter: 30 },
    to: { year: 2165, month: 'Oct', book: 1, chapter: 39 },
    status: 'stationed',
    locationId: 'delta-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bender',
    from: { year: 2165, month: 'Oct', book: 1, chapter: 39 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'delta-eridani',
    destinationId: 'gamma-leporis',
  },

  // --- Henry Roberts (already at Epsilon Indi when Linus arrives) ---
  {
    bobId: 'henry',
    from: { year: 2165, month: 'Apr', book: 1, chapter: 40 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-indi',
    originId: null,
    destinationId: null,
  },

  // --- Bart ---
  {
    bobId: 'bart',
    from: { year: 2165, month: 'Jan', book: 1, chapter: 45 },
    to: null,
    status: 'stationed',
    locationId: 'alpha-centauri',
    originId: null,
    destinationId: null,
  },

  // --- Ralph ---
  {
    bobId: 'ralph',
    from: { year: 2170, month: 'Oct', book: 1, chapter: 54 },
    to: null,
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },

  // --- Bert ---
  {
    bobId: 'bert',
    from: { year: 2171, month: 'Apr', book: 1, chapter: 58 },
    to: { year: 2188, month: 'Sep', book: 1, chapter: 61 },
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: 'omicron2-eridani',
  },
  {
    bobId: 'bert',
    from: { year: 2188, month: 'Sep', book: 1, chapter: 61 },
    to: null,
    status: 'stationed',
    locationId: 'omicron2-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Ernie ---
  {
    bobId: 'ernie',
    from: { year: 2171, month: 'Apr', book: 1, chapter: 58 },
    to: { year: 2188, month: 'Sep', book: 1, chapter: 61 },
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: 'omicron2-eridani',
  },
  {
    bobId: 'ernie',
    from: { year: 2188, month: 'Sep', book: 1, chapter: 61 },
    to: null,
    status: 'stationed',
    locationId: 'omicron2-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Howard ---
  {
    bobId: 'howard',
    from: { year: 2171, month: 'Apr', book: 1, chapter: 58 },
    to: { year: 2188, month: 'Sep', book: 1, chapter: 61 },
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: 'omicron2-eridani',
  },
  {
    bobId: 'howard',
    from: { year: 2188, month: 'Sep', book: 1, chapter: 61 },
    to: null,
    status: 'stationed',
    locationId: 'omicron2-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Khan (only survivor of the 82 Eridani raid; whereabouts unknown after) ---
  {
    bobId: 'khan',
    from: { year: 2185, month: 'Apr', book: 1, chapter: 60 },
    to: { year: 2185, month: 'Apr', book: 1, chapter: 60 },
    status: 'stationed',
    locationId: '82-eridani',
    originId: null,
    destinationId: null,
  },

  // --- The seven Bill clones lost at 82 Eridani (chapter 60) ---
  ...['hannibal', 'tom', 'barney', 'fred', 'kyle-jackson', 'ned-hector', 'elmer'].map(
    (bobId) => ({
      bobId,
      from: { year: 2185, month: 'Apr' as const, book: 1, chapter: 60 },
      to: null,
      status: 'destroyed' as const,
      locationId: '82-eridani',
      originId: null,
      destinationId: null,
    }),
  ),
];
