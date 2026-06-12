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
    to: { year: 2233, month: 'Jun', book: 3, chapter: 72 },
    status: 'stationed',
    locationId: 'delta-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bob',
    from: { year: 2233, month: 'Jun', book: 3, chapter: 72 },
    to: { year: 2263, month: 'Oct', book: 3, chapter: 76 },
    status: 'in-flight',
    locationId: null,
    originId: 'delta-eridani',
    destinationId: 'sol',
  },
  // Bob's pilgrimage to Earth; he heads for deep space afterwards.
  {
    bobId: 'bob',
    from: { year: 2263, month: 'Oct', book: 3, chapter: 76 },
    to: { year: 2263, month: 'Oct', book: 3, chapter: 76 },
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  // Book 4: back at Eden, then the long search that ends at Eta Leporis.
  {
    bobId: 'bob',
    from: { year: 2296, month: 'Jan', book: 4, part: 1, chapter: 2 },
    to: { year: 2296, month: 'Jan', book: 4, part: 1, chapter: 2 },
    status: 'stationed',
    locationId: 'delta-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bob',
    from: { year: 2296, month: 'Jan', book: 4, part: 1, chapter: 2 },
    to: { year: 2331, month: 'Sep', book: 4, part: 1, chapter: 3 },
    status: 'in-flight',
    locationId: null,
    originId: 'delta-eridani',
    destinationId: 'eta-leporis',
  },
  {
    bobId: 'bob',
    from: { year: 2331, month: 'Sep', book: 4, part: 1, chapter: 3 },
    to: { year: 2336, month: 'Feb', book: 5, chapter: 4 },
    status: 'stationed',
    locationId: 'eta-leporis',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bob',
    from: { year: 2336, month: 'Feb', book: 5, chapter: 4 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'eta-leporis',
    destinationId: '82-eridani',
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
    to: { year: 2333, month: 'Jun', book: 4, part: 1, chapter: 7 },
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  // Book 4: Riker (now Will) retires to Valhalla at 82 Eridani; Book 5: he
  // explores aboard the Nostromo (whereabouts unknown) then turns up at
  // Omicron² Eridani.
  {
    bobId: 'riker',
    from: { year: 2333, month: 'Jun', book: 4, part: 1, chapter: 7 },
    to: { year: 2339, month: 'Aug', book: 5, chapter: 20 },
    status: 'stationed',
    locationId: '82-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'riker',
    from: { year: 2345, month: 'Feb', book: 5, chapter: 66 },
    to: null,
    status: 'stationed',
    locationId: 'omicron2-eridani',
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

  // --- Mario (moves on from Beta Hydri without stopping, then onward to
  // Gliese 54, then flees back to Zeta Tucanae ahead of the Others) ---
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
    to: { year: 2176, month: 'Nov', book: 2, chapter: 10 },
    status: 'in-flight',
    locationId: null,
    originId: 'beta-hydri',
    destinationId: 'zeta-tucanae',
  },
  {
    bobId: 'mario',
    from: { year: 2176, month: 'Nov', book: 2, chapter: 10 },
    to: { year: 2180, month: 'May', book: 2, chapter: 13 },
    status: 'in-flight',
    locationId: null,
    originId: 'zeta-tucanae',
    destinationId: 'gliese-54',
  },
  {
    bobId: 'mario',
    from: { year: 2180, month: 'May', book: 2, chapter: 13 },
    to: { year: 2204, month: 'Oct', book: 2, chapter: 55 },
    status: 'stationed',
    locationId: 'gliese-54',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'mario',
    from: { year: 2204, month: 'Oct', book: 2, chapter: 55 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'gliese-54',
    destinationId: 'zeta-tucanae',
  },

  // --- Garfield (moves to Alpha Centauri for his own Skunk Works in Book 5) ---
  {
    bobId: 'garfield',
    from: { year: 2145, month: 'Dec', book: 1, chapter: 20 },
    to: { year: 2336, month: 'Jan', book: 5, chapter: 2 },
    status: 'stationed',
    locationId: 'epsilon-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'garfield',
    from: { year: 2336, month: 'Jan', book: 5, chapter: 2 },
    to: null,
    status: 'stationed',
    locationId: 'alpha-centauri',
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
    to: { year: 2176, month: 'Aug', book: 2, chapter: 37 },
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  // Homer self-deactivates and deletes his backups after the VEHEMENT hack.
  {
    bobId: 'homer',
    from: { year: 2176, month: 'Aug', book: 2, chapter: 37 },
    to: null,
    status: 'destroyed',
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
    to: { year: 2178, month: 'May', book: 2, chapter: 32 },
    status: 'stationed',
    locationId: 'epsilon-indi',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'linus',
    from: { year: 2178, month: 'May', book: 2, chapter: 32 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-eridani',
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

  // --- Marvin (leaves for Pi³ Orionis in Book 2; no arrival logged) ---
  {
    bobId: 'marvin',
    from: { year: 2165, month: 'Apr', book: 1, chapter: 30 },
    to: { year: 2173, month: 'Dec', book: 2, chapter: 22 },
    status: 'stationed',
    locationId: 'delta-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'marvin',
    from: { year: 2173, month: 'Dec', book: 2, chapter: 22 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'delta-eridani',
    destinationId: 'pi3-orionis',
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
    to: { year: 2178, month: 'Mar', book: 2, chapter: 27 },
    status: 'in-flight',
    locationId: null,
    originId: 'delta-eridani',
    destinationId: 'kappa-ceti',
  },
  {
    bobId: 'luke',
    from: { year: 2178, month: 'Mar', book: 2, chapter: 27 },
    to: null,
    status: 'stationed',
    locationId: 'kappa-ceti',
    originId: null,
    destinationId: null,
  },

  // --- Bender (departs for Gamma Leporis; his fate surfaces in Book 4) ---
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
    to: { year: 2332, month: 'Nov', book: 4, part: 1, chapter: 5 },
    status: 'in-flight',
    locationId: null,
    originId: 'delta-eridani',
    destinationId: 'gamma-leporis',
  },
  // Bender's matrix is recovered and reactivated at Eta Leporis in Book 4.
  {
    bobId: 'bender',
    from: { year: 2334, month: 'Sep', book: 4, part: 2, chapter: 30 },
    to: null,
    status: 'stationed',
    locationId: 'eta-leporis',
    originId: null,
    destinationId: null,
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
    to: { year: 2195, month: 'Apr', book: 2, chapter: 51 },
    status: 'stationed',
    locationId: 'omicron2-eridani',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'howard',
    from: { year: 2195, month: 'Apr', book: 2, chapter: 51 },
    to: { year: 2210, month: 'Dec', book: 2, chapter: 67 },
    status: 'in-flight',
    locationId: null,
    originId: 'omicron2-eridani',
    destinationId: 'hip-14101',
  },
  {
    bobId: 'howard',
    from: { year: 2210, month: 'Dec', book: 2, chapter: 67 },
    to: { year: 2244, month: 'Feb', book: 3, chapter: 62 },
    status: 'stationed',
    locationId: 'hip-14101',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'howard',
    from: { year: 2244, month: 'Feb', book: 3, chapter: 62 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-indi',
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

  // ===================== Book 2 (For We Are Many) =====================

  // --- Mulder (leaves Poseidon in 2201; destination not logged) ---
  {
    bobId: 'mulder',
    from: { year: 2170, month: 'Oct', book: 2, chapter: 4 },
    to: { year: 2201, month: 'Nov', book: 2, chapter: 62 },
    status: 'stationed',
    locationId: 'eta-cassiopeiae',
    originId: null,
    destinationId: null,
  },

  // --- Skinner & Jonny ---
  {
    bobId: 'skinner',
    from: { year: 2170, month: 'Oct', book: 2, chapter: 4 },
    to: null,
    status: 'stationed',
    locationId: 'eta-cassiopeiae',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'jonny',
    from: { year: 2170, month: 'Oct', book: 2, chapter: 4 },
    to: null,
    status: 'stationed',
    locationId: 'eta-cassiopeiae',
    originId: null,
    destinationId: null,
  },

  // --- Sam (escorts Exodus-3 to Omicron² Eridani) ---
  {
    bobId: 'sam',
    from: { year: 2171, month: 'Jul', book: 2, chapter: 7 },
    to: { year: 2189, month: 'Apr', book: 2, chapter: 8 },
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: 'omicron2-eridani',
  },
  {
    bobId: 'sam',
    from: { year: 2189, month: 'Apr', book: 2, chapter: 8 },
    to: null,
    status: 'stationed',
    locationId: 'omicron2-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Pete (goes his own way; whereabouts unknown after) ---
  {
    bobId: 'pete',
    from: { year: 2174, month: 'Mar', book: 2, chapter: 24 },
    to: { year: 2174, month: 'Mar', book: 2, chapter: 24 },
    status: 'stationed',
    locationId: 'delta-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Victor (follows Bender's route; no arrival in Book 2) ---
  {
    bobId: 'victor',
    from: { year: 2174, month: 'Mar', book: 2, chapter: 24 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'delta-eridani',
    destinationId: 'gamma-leporis',
  },

  // --- Bashful (destroyed by the Others at Gliese 877) ---
  {
    bobId: 'bashful',
    from: { year: 2180, month: 'May', book: 2, chapter: 13 },
    to: { year: 2187, month: 'Nov', book: 2, chapter: 30 },
    status: 'in-flight',
    locationId: null,
    originId: 'gliese-54',
    destinationId: 'gliese-877',
  },
  {
    bobId: 'bashful',
    from: { year: 2187, month: 'Nov', book: 2, chapter: 30 },
    to: null,
    status: 'destroyed',
    locationId: 'gliese-877',
    originId: null,
    destinationId: null,
  },

  // --- Dopey, Sleepy, Hungry (head out in unlogged directions) ---
  ...['dopey', 'sleepy', 'hungry'].map((bobId) => ({
    bobId,
    from: { year: 2180, month: 'May' as const, book: 2, chapter: 13 },
    to: { year: 2180, month: 'May' as const, book: 2, chapter: 13 },
    status: 'stationed' as const,
    locationId: 'gliese-54',
    originId: null,
    destinationId: null,
  })),

  // --- Hal (destroyed at Gliese 877, later restored from backup) ---
  {
    bobId: 'hal',
    from: { year: 2188, month: 'May', book: 2, chapter: 38 },
    to: { year: 2196, month: 'Apr', book: 2, chapter: 53 },
    status: 'destroyed',
    locationId: 'gliese-877',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'hal',
    from: { year: 2196, month: 'Apr', book: 2, chapter: 53 },
    to: { year: 2197, month: 'Oct', book: 2, chapter: 54 },
    status: 'stationed',
    locationId: 'gliese-877',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'hal',
    from: { year: 2197, month: 'Oct', book: 2, chapter: 54 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'gliese-877',
    destinationId: 'gliese-54',
  },

  // --- Loki (leads the second 82 Eridani strike) ---
  {
    bobId: 'loki',
    from: { year: 2185, month: 'Jun', book: 2, chapter: 34 },
    to: { year: 2195, month: 'Nov', book: 2, chapter: 50 },
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: '82-eridani',
  },
  {
    bobId: 'loki',
    from: { year: 2195, month: 'Nov', book: 2, chapter: 50 },
    to: null,
    status: 'stationed',
    locationId: '82-eridani',
    originId: null,
    destinationId: null,
  },

  // --- The 82 Eridani strike force (incl. Elmer restored from backup) ---
  ...['elmer', 'jeffery', 'milton', 'zeke', 'verne', 'surly', 'hank'].map((bobId) => ({
    bobId,
    from: { year: 2195, month: 'Nov' as const, book: 2, chapter: 50 },
    to: null,
    status: 'stationed' as const,
    locationId: '82-eridani',
    originId: null,
    destinationId: null,
  })),

  // --- Rudy & Edwin (Exodus-6 to Klown Kar Planet, Epsilon Indi) ---
  {
    bobId: 'rudy',
    from: { year: 2190, month: 'Feb', book: 2, chapter: 46 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-indi',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'edwin',
    from: { year: 2190, month: 'Feb', book: 2, chapter: 46 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'epsilon-indi',
    destinationId: 'sol',
  },

  // --- Marcus & Monty (colony transport to Poseidon) ---
  {
    bobId: 'marcus',
    from: { year: 2195, month: 'Mar', book: 2, chapter: 49 },
    to: null,
    status: 'stationed',
    locationId: 'eta-cassiopeiae',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'monty',
    from: { year: 2195, month: 'Mar', book: 2, chapter: 49 },
    to: null,
    status: 'in-flight',
    locationId: null,
    originId: 'eta-cassiopeiae',
    destinationId: 'sol',
  },

  // --- Dexter (takes over Omicron² Eridani from Howard) ---
  {
    bobId: 'dexter',
    from: { year: 2195, month: 'Apr', book: 2, chapter: 51 },
    to: null,
    status: 'stationed',
    locationId: 'omicron2-eridani',
    originId: null,
    destinationId: null,
  },

  // --- Claude & Jacques (Pavonis expeditions) ---
  {
    bobId: 'claude',
    from: { year: 2205, month: 'Apr', book: 2, chapter: 59 },
    to: { year: 2205, month: 'May', book: 2, chapter: 60 },
    status: 'in-flight',
    locationId: null,
    originId: 'gliese-54',
    destinationId: 'gamma-pavonis',
  },
  // Claude flees Gamma Pavonis during the Battle of Newholme (Book 4).
  {
    bobId: 'claude',
    from: { year: 2205, month: 'May', book: 2, chapter: 60 },
    to: { year: 2334, month: 'Jul', book: 4, part: 2, chapter: 7 },
    status: 'stationed',
    locationId: 'gamma-pavonis',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'jacques',
    from: { year: 2205, month: 'Apr', book: 2, chapter: 59 },
    to: { year: 2207, month: 'Feb', book: 2, chapter: 63 },
    status: 'in-flight',
    locationId: null,
    originId: 'gliese-54',
    destinationId: 'delta-pavonis',
  },
  {
    bobId: 'jacques',
    from: { year: 2207, month: 'Feb', book: 2, chapter: 63 },
    to: { year: 2221, month: 'Apr', book: 2, chapter: 77 },
    status: 'stationed',
    locationId: 'delta-pavonis',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'jacques',
    from: { year: 2221, month: 'Apr', book: 2, chapter: 77 },
    to: { year: 2247, month: 'May', book: 3, chapter: 45 },
    status: 'in-flight',
    locationId: null,
    originId: 'delta-pavonis',
    destinationId: 'hip-84051',
  },
  {
    bobId: 'jacques',
    from: { year: 2247, month: 'May', book: 3, chapter: 45 },
    to: null,
    status: 'stationed',
    locationId: 'hip-84051',
    originId: null,
    destinationId: null,
  },

  // --- Oliver (brought online at Alpha Centauri via SCUT backup) ---
  {
    bobId: 'oliver',
    from: { year: 2205, month: 'Sep', book: 2, chapter: 61 },
    to: null,
    status: 'stationed',
    locationId: 'alpha-centauri',
    originId: null,
    destinationId: null,
  },

  // --- Phineas & Ferb (fly the Pav refuge ships toward HIP 84051) ---
  ...['phineas', 'ferb'].map((bobId) => ({
    bobId,
    from: { year: 2217, month: 'Feb' as const, book: 2, chapter: 73 },
    to: { year: 2221, month: 'Apr' as const, book: 2, chapter: 77 },
    status: 'stationed' as const,
    locationId: 'delta-pavonis',
    originId: null,
    destinationId: null,
  })),
  ...['phineas', 'ferb'].map((bobId) => ({
    bobId,
    from: { year: 2221, month: 'Apr' as const, book: 2, chapter: 77 },
    to: { year: 2247, month: 'May' as const, book: 3, chapter: 45 },
    status: 'in-flight' as const,
    locationId: null,
    originId: 'delta-pavonis',
    destinationId: 'hip-84051',
  })),

  // ===================== Book 3 (All These Worlds) =====================

  // Phineas leaves for the Large Magellanic Cloud (Book 4); Ferb later
  // reports from above the galactic plane (Book 5).
  {
    bobId: 'phineas',
    from: { year: 2247, month: 'May', book: 3, chapter: 45 },
    to: { year: 2331, month: 'Nov', book: 4, part: 1, chapter: 1 },
    status: 'stationed',
    locationId: 'hip-84051',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'ferb',
    from: { year: 2247, month: 'May', book: 3, chapter: 45 },
    to: { year: 2342, month: 'Mar', book: 5, chapter: 32 },
    status: 'stationed',
    locationId: 'hip-84051',
    originId: null,
    destinationId: null,
  },

  // --- Icarus & Daedalus (Bill's long-shot mission; they head for the
  // galactic core afterwards, so they drop to Unknown) ---
  ...['icarus', 'daedalus'].map((bobId) => ({
    bobId,
    from: { year: 2223, month: 'Jan' as const, book: 3, chapter: 6 },
    to: { year: 2257, month: 'Apr' as const, book: 3, chapter: 70 },
    status: 'in-flight' as const,
    locationId: null,
    originId: 'epsilon-eridani',
    destinationId: 'gliese-877',
  })),
  ...['icarus', 'daedalus'].map((bobId) => ({
    bobId,
    from: { year: 2257, month: 'Apr' as const, book: 3, chapter: 70 },
    to: { year: 2257, month: 'Apr' as const, book: 3, chapter: 70 },
    status: 'stationed' as const,
    locationId: 'gliese-877',
    originId: null,
    destinationId: null,
  })),

  // --- Mack, Isaac, Jack, Owen (colony ships at 82 Eridani) ---
  ...['mack', 'isaac', 'jack', 'owen'].map((bobId) => ({
    bobId,
    from: { year: 2220, month: 'Oct' as const, book: 3, chapter: 18 },
    to: null,
    status: 'stationed' as const,
    locationId: '82-eridani',
    originId: null,
    destinationId: null,
  })),

  // --- Herschel & Neil ---
  {
    bobId: 'herschel',
    from: { year: 2227, month: 'Mar', book: 3, chapter: 22 },
    to: { year: 2227, month: 'Oct', book: 3, chapter: 33 },
    status: 'stationed',
    locationId: 'delta-pavonis',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'herschel',
    from: { year: 2227, month: 'Oct', book: 3, chapter: 33 },
    to: { year: 2257, month: 'Apr', book: 3, chapter: 58 },
    status: 'in-flight',
    locationId: null,
    originId: 'delta-pavonis',
    destinationId: 'sol',
  },
  {
    bobId: 'herschel',
    from: { year: 2257, month: 'Apr', book: 3, chapter: 58 },
    to: { year: 2259, month: 'Jan', book: 3, chapter: 75 },
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'herschel',
    from: { year: 2259, month: 'Jan', book: 3, chapter: 75 },
    to: { year: 2330, month: 'Jan', book: 5, chapter: 7 },
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: '82-eridani',
  },
  {
    bobId: 'neil',
    from: { year: 2227, month: 'Mar', book: 3, chapter: 22 },
    to: { year: 2227, month: 'Oct', book: 3, chapter: 33 },
    status: 'stationed',
    locationId: 'delta-pavonis',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'neil',
    from: { year: 2227, month: 'Oct', book: 3, chapter: 33 },
    to: { year: 2257, month: 'Apr', book: 3, chapter: 58 },
    status: 'in-flight',
    locationId: null,
    originId: 'delta-pavonis',
    destinationId: 'sol',
  },
  {
    bobId: 'neil',
    from: { year: 2257, month: 'Apr', book: 3, chapter: 58 },
    to: { year: 2259, month: 'Jan', book: 3, chapter: 75 },
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'neil',
    from: { year: 2259, month: 'Jan', book: 3, chapter: 75 },
    to: { year: 2330, month: 'Jan', book: 5, chapter: 7 },
    status: 'in-flight',
    locationId: null,
    originId: 'sol',
    destinationId: '82-eridani',
  },
  // The Bellerophon's long haul: 82 Eridani → New Pav → Omicron² Eridani
  // (Books 4–5; the wiki's sightings are sparse, so legs are approximate).
  ...['herschel', 'neil'].flatMap((bobId) => [
    {
      bobId,
      from: { year: 2330, month: 'Jan' as const, book: 5, chapter: 7 },
      to: { year: 2332, month: 'Oct' as const, book: 4, part: 1, chapter: 4 },
      status: 'in-flight' as const,
      locationId: null,
      originId: '82-eridani',
      destinationId: 'hip-84051',
    },
    {
      bobId,
      from: { year: 2332, month: 'Oct' as const, book: 4, part: 1, chapter: 4 },
      to: { year: 2333, month: 'Sep' as const, book: 4, part: 1, chapter: 10 },
      status: 'stationed' as const,
      locationId: 'hip-84051',
      originId: null,
      destinationId: null,
    },
    {
      bobId,
      from: { year: 2333, month: 'Sep' as const, book: 4, part: 1, chapter: 10 },
      to: { year: 2345, month: 'Feb' as const, book: 5, chapter: 66 },
      status: 'in-flight' as const,
      locationId: null,
      originId: 'hip-84051',
      destinationId: 'omicron2-eridani',
    },
    {
      bobId,
      from: { year: 2345, month: 'Feb' as const, book: 5, chapter: 66 },
      to: null,
      status: 'stationed' as const,
      locationId: 'omicron2-eridani',
      originId: null,
      destinationId: null,
    },
  ]),

  // --- Bridget (replicated at HIP 14101, later moves with Howard) ---
  {
    bobId: 'bridget',
    from: { year: 2220, month: 'Oct', book: 3, chapter: 41 },
    to: { year: 2244, month: 'Feb', book: 3, chapter: 62 },
    status: 'stationed',
    locationId: 'hip-14101',
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'bridget',
    from: { year: 2244, month: 'Feb', book: 3, chapter: 62 },
    to: null,
    status: 'stationed',
    locationId: 'epsilon-indi',
    originId: null,
    destinationId: null,
  },

  // --- Hannibal (restored from backup to lead the Jokers at Sol) ---
  {
    bobId: 'hannibal',
    from: { year: 2257, month: 'Apr', book: 3, chapter: 66 },
    to: null,
    status: 'stationed',
    locationId: 'sol',
    originId: null,
    destinationId: null,
  },

  // ============== Books 4–5 (Heaven's River, Not Till We Are Lost) ==============

  // --- Hugh (physically transfers to Eta Leporis during the expedition;
  // back with the Skippies afterwards, location unlogged) ---
  {
    bobId: 'hugh',
    from: { year: 2334, month: 'Jul', book: 4, part: 2, chapter: 5 },
    to: { year: 2334, month: 'Sep', book: 4, part: 2, chapter: 29 },
    status: 'stationed',
    locationId: 'eta-leporis',
    originId: null,
    destinationId: null,
  },

  // --- Virt-dwelling Bobs with no logged physical location ---
  ...([
    ['jeremy', { year: 2331, month: 'Sep', book: 4, part: 1, chapter: 3 }],
    ['conan', { year: 2333, month: 'Jun', book: 4, part: 1, chapter: 7 }],
    ['gandalf', { year: 2333, month: 'Aug', book: 4, part: 1, chapter: 9 }],
    ['locutus', { year: 2333, month: 'Aug', book: 4, part: 1, chapter: 9 }],
    ['kevin', { year: 2334, month: 'Aug', book: 4, part: 2, chapter: 17 }],
    ['lenny', { year: 2334, month: 'Sep', book: 4, part: 2, chapter: 24 }],
    ['george', { year: 2342, month: 'Mar', book: 5, chapter: 32 }],
    ['mud', { year: 2345, month: 'Jan', book: 5, chapter: 67 }],
  ] as const).map(([bobId, from]) => ({
    bobId,
    from,
    to: null,
    status: 'unknown' as const,
    locationId: null,
    originId: null,
    destinationId: null,
  })),

  // --- Theresa (Quinlan replicant; matrix hosted at Heaven's River) ---
  {
    bobId: 'theresa',
    from: { year: 2340, month: 'Mar', book: 5, chapter: 16 },
    to: null,
    status: 'stationed',
    locationId: 'eta-leporis',
    originId: null,
    destinationId: null,
  },

  // --- Gunther (Centaur replicant; found adrift, returns home) ---
  {
    bobId: 'gunther',
    from: { year: 2321, month: 'Oct', book: 5, chapter: 43 },
    to: { year: 2329, month: 'Jan', book: 5, chapter: 48 },
    status: 'unknown',
    locationId: null,
    originId: null,
    destinationId: null,
  },
  {
    bobId: 'gunther',
    from: { year: 2329, month: 'Jan', book: 5, chapter: 48 },
    to: null,
    status: 'stationed',
    locationId: 'centaurvania',
    originId: null,
    destinationId: null,
  },

  // --- Xavier (at Newholme, Gamma Pavonis) ---
  {
    bobId: 'xavier',
    from: { year: 2342, month: 'Aug', book: 5, chapter: 26 },
    to: null,
    status: 'stationed',
    locationId: 'gamma-pavonis',
    originId: null,
    destinationId: null,
  },
];
