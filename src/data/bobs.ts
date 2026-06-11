import type { Bob } from '../types';

// Seed data: Book 1 replicants. Years/chapters are approximate where the
// books are vague — edit freely as more canonical data is added.
export const bobs: Bob[] = [
  {
    id: 'bob',
    name: 'Bob',
    parentId: null,
    generation: 0,
    firstAppears: { year: 2133, book: 1, chapter: 2 },
  },
  {
    id: 'riker',
    name: 'Riker',
    parentId: 'bob',
    generation: 1,
    firstAppears: { year: 2145, book: 1, chapter: 17 },
  },
  {
    id: 'bill',
    name: 'Bill',
    parentId: 'bob',
    generation: 1,
    firstAppears: { year: 2145, book: 1, chapter: 17 },
  },
  {
    id: 'milo',
    name: 'Milo',
    parentId: 'bob',
    generation: 1,
    firstAppears: { year: 2145, book: 1, chapter: 17 },
  },
  {
    id: 'mario',
    name: 'Mario',
    parentId: 'bob',
    generation: 1,
    firstAppears: { year: 2145, book: 1, chapter: 17 },
  },
  {
    id: 'garfield',
    name: 'Garfield',
    parentId: 'bill',
    generation: 2,
    firstAppears: { year: 2158, book: 1, chapter: 32 },
  },
  {
    id: 'calvin',
    name: 'Calvin',
    parentId: 'bill',
    generation: 2,
    firstAppears: { year: 2163, book: 1, chapter: 40 },
  },
  {
    id: 'goku',
    name: 'Goku',
    parentId: 'bill',
    generation: 2,
    firstAppears: { year: 2163, book: 1, chapter: 40 },
  },
  {
    id: 'linus',
    name: 'Linus',
    parentId: 'bill',
    generation: 2,
    firstAppears: { year: 2163, book: 1, chapter: 40 },
  },
];

export const bobById = new Map(bobs.map((b) => [b.id, b]));
