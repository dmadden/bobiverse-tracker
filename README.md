# Bobiverse Galaxy Timeline

An interactive galaxy map for the [Bobiverse](https://bobiverse.fandom.com/wiki/Timeline) book
series. Pick a point in the story timeline and the map shows where every known Bob/replicant is:
stationed at a star system, in flight between systems (interpolated along the route), or
unknown/off-map. Clicking a Bob or system opens a detail panel with lineage and event history.

Timeline data is seeded from the
[Bobiverse fandom wiki timeline](https://bobiverse.fandom.com/wiki/Timeline) as local structured
data files — nothing is scraped at runtime. The current seed covers Books 1–3 in full
(*We Are Legion (We Are Bob)*, *For We Are Many*, *All These Worlds* — 214 chapters).

**Spoiler cap**: the "Spoilers ≤ Book" selector in the header hides all timeline points, events,
and replicants from books beyond the selected one. It defaults to Book 2 and persists in
`localStorage`. Note that the data files themselves (and parts of this README) contain spoilers
through the highest seeded book.

## Running

```bash
npm install
npm run dev      # dev server (http://localhost:5173)
npm test         # unit tests (vitest)
npm run build    # production build to dist/
npm run lint
```

## How it works

The app is entirely data-driven. All story knowledge lives in `src/data/`; the rendering and
lookup logic in `src/utils/` and `src/components/` never hard-codes story facts, so adding more
books only means adding data.

| File | What it holds |
|---|---|
| `src/data/starSystems.ts` | Star systems with fictional 2D coordinates (ly-scale, Sol at origin) |
| `src/data/bobs.ts` | Every replicant, with `parentId` clone links and `firstAppears` |
| `src/data/timelineEvents.ts` | Story events — these define the slider's timeline points |
| `src/data/locationIntervals.ts` | Where each Bob is between two timeline points |
| `src/utils/timeline.ts` | Timeline ordering, events-up-to-point, clone-tree lineage |
| `src/utils/interpolation.ts` | Active-location resolution and in-flight interpolation |

A `TimePoint` is `{ year, month?, book, chapter }`. **Ordering is by in-universe date
(year, month)** — the books interleave POV threads, so chapter numbers are NOT chronological
(Book 1 Ch 22 happens in 2150, Ch 21 in 2157) — with `(book, chapter)` as tiebreaker. The slider
moves across the ordered, deduplicated set of points found in `timelineEvents`. Jumping to a
book/chapter resolves the map at that chapter's in-universe date; a chapter with no event borrows
the date of the nearest known chapter in the same book.

A Bob's location at the selected point is the `LocationInterval` with the latest `from` at or
before the point, among intervals still covering it (`to: null` means open-ended). A Bob with no
covering interval shows in the **Unknown / Off-map** list instead of on the map. In-flight Bobs
are placed along the origin→destination line at a fraction based on calendar time, clamped to
[0, 1].

## Adding more timeline data

1. **Events** — `src/data/timelineEvents.ts` is generated from the wiki by
   `scripts/generate-events.py` (see its docstring); extend that script for later books
   (per-chapter bob lists and event types are curated in the script), or append entries by hand.
   Each event needs a unique `id`, a `year`/`month`/`book`/`chapter`, the `bobIds` involved, a
   `type`, an optional `locationId`, and a description.
2. **Location intervals** — append to `src/data/locationIntervals.ts`. For a stationed stretch set
   `status: 'stationed'` and `locationId`; for travel set `status: 'in-flight'` with `originId`
   and `destinationId`; for a death set `status: 'destroyed'` with `locationId`. Use `to: null`
   for "still true at the end of seeded data". Adjacent intervals should share their boundary
   point; the later interval wins at the boundary.

The tests in `src/data/data.test.ts` validate cross-references (every bob/system id used must
exist, every seeded book's chapters must all have events — update `chapterCounts` there when
adding a book), so `npm test` catches most data mistakes.

## Adding Bobs and star systems

- **Bobs** — add to `src/data/bobs.ts` with `parentId` pointing at the cloning Bob, the right
  `generation`, and `firstAppears` set to the clone event's point. Then give the new Bob at least
  one location interval starting at that point.
- **Star systems** — add to `src/data/starSystems.ts`. Coordinates are approximate and fictional
  (roughly light-years, Sol at the origin, +x east / +y north on the map) — edit freely; the map
  scales them by a constant in `GalaxyMap.tsx`.

## Current limitations

**Spoiler warning: the list below references events through Book 3.**

- Books 1–3 are seeded; Books 4–5 are not yet in the data. The wiki timeline table covers all
  five books, so the same pipeline extends to them.
- Several journeys have no logged endpoint (Bender and Victor to Gamma Leporis, Marvin to
  Pi³ Orionis, Hal back to Gliese 54, Edwin and Monty to Sol) — those Bobs render near their
  origin on the route until arrival data is added.
- Bobs whose whereabouts the books leave open (Khan, Pete, Dopey, Sleepy, Hungry, Mulder after
  leaving Poseidon, Bob and Icarus/Daedalus after their Book 3 departures) drop to the
  Unknown / Off-map list.
- Several escort/colony Bobs (Marcus, Monty, Dexter, Mack, Isaac, Jack, Owen, Herschel, Neil)
  have unknown parentage — the wiki doesn't name who cloned them.
- Star coordinates are fictional approximations, not real astrometry.
- No spoiler-range setting yet — all seeded data is always visible. The wiki flags spoilers
  through Book 5, so a "max book" filter is a natural next step.
- Travel paths are straight lines with linear calendar-time interpolation (no acceleration
  profiles).
- The clone tree is shown via lineage highlighting and the info panel, not as a separate
  family-tree view.
