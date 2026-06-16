import type { StarSystem } from '../types';

// Seed data sourced from the Bobiverse fandom wiki timeline
// (https://bobiverse.fandom.com/wiki/Timeline). Coordinates are approximate,
// fictional, light-year-scale positions with Sol at the origin — edit freely.
// firstBook drives the spoiler cap: systems from later books stay hidden.
export const starSystems: StarSystem[] = [
  { id: 'sol', name: 'Sol', x: 0, y: 0, type: 'home', firstBook: 1 },
  { id: 'alpha-centauri', name: 'Alpha Centauri', x: 4, y: 3, type: 'star', firstBook: 1 },
  { id: 'epsilon-eridani', name: 'Epsilon Eridani', x: -10, y: 3, type: 'star', firstBook: 1 },
  { id: 'epsilon-indi', name: 'Epsilon Indi', x: -8, y: -8, type: 'star', firstBook: 1 },
  { id: 'omicron2-eridani', name: 'Omicron² Eridani', x: -14, y: -5, type: 'star', firstBook: 1 },
  { id: 'delta-eridani', name: 'Delta Eridani', x: -25, y: 12, type: 'star', firstBook: 1 },
  { id: 'beta-hydri', name: 'Beta Hydri', x: -18, y: -16, type: 'star', firstBook: 1 },
  { id: '82-eridani', name: '82 Eridani', x: -22, y: -6, type: 'star', firstBook: 1 },
  { id: 'kappa-ceti', name: 'Kappa Ceti', x: -6, y: 16, type: 'star', firstBook: 1 },
  { id: 'gamma-leporis', name: 'Gamma Leporis', x: -29, y: 2, type: 'star', firstBook: 1 },
  { id: 'zeta-tucanae', name: 'Zeta Tucanae', x: -25, y: -19, type: 'star', firstBook: 1 },
  { id: 'eta-cassiopeiae', name: 'Eta Cassiopeiae', x: 8, y: 17, type: 'star', firstBook: 2 },
  { id: 'pi3-orionis', name: 'Pi³ Orionis', x: -12, y: 22, type: 'star', firstBook: 2 },
  { id: 'gliese-54', name: 'Gliese 54', x: -31, y: -21, type: 'star', firstBook: 2 },
  { id: 'gliese-877', name: 'Gliese 877', x: -36, y: -12, type: 'star', firstBook: 2 },
  { id: 'gamma-pavonis', name: 'Gamma Pavonis', x: -8, y: -26, type: 'star', firstBook: 2 },
  { id: 'delta-pavonis', name: 'Delta Pavonis', x: -2, y: -20, type: 'star', firstBook: 2 },
  { id: 'hip-14101', name: 'HIP 14101', x: 16, y: -14, type: 'star', firstBook: 2 },
  { id: 'hip-84051', name: 'HIP 84051', x: 22, y: -24, type: 'star', firstBook: 2 },
  { id: 'eta-leporis', name: 'Eta Leporis', x: -35, y: 6, type: 'star', firstBook: 4 },
  { id: 'jabberwocky', name: 'Jabberwocky', x: 28, y: 8, type: 'unknown', firstBook: 5, region: 'offmap' },
  { id: 'centaurvania', name: 'Centaurvania', x: 34, y: 20, type: 'unknown', firstBook: 5, region: 'offmap' },
];

export const starSystemById = new Map(starSystems.map((s) => [s.id, s]));
