# Bobiverse Galaxy Timeline

An interactive galaxy map for the [Bobiverse](https://bobiverse.fandom.com/wiki/Timeline) book
series. Pick a point in the story timeline and the map shows where every known Bob/replicant is:
stationed at a star system, in flight between systems (interpolated along the route), or
unknown/off-map. Clicking a Bob or system opens a detail panel with lineage and event history.

Timeline data is seeded from the
[Bobiverse fandom wiki timeline](https://bobiverse.fandom.com/wiki/Timeline) as local structured
data files — nothing is scraped at runtime. The current seed covers Book 1 (*We Are Legion (We Are
Bob)*); years and chapter numbers are approximate where the books are vague.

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

A `TimePoint` is `{ year, month?, book, chapter }`. Story order is `(book, chapter)`; year and
month are display data and drive in-flight interpolation. The slider moves across the ordered,
deduplicated set of points found in `timelineEvents`.

A Bob's location at the selected point is the `LocationInterval` with the latest `from` at or
before the point, among intervals still covering it (`to: null` means open-ended). A Bob with no
covering interval shows in the **Unknown / Off-map** list instead of on the map. In-flight Bobs
are placed along the origin→destination line at a fraction based on calendar time, clamped to
[0, 1].

## Adding more timeline data

1. **Events** — append to `src/data/timelineEvents.ts`. Each event needs a unique `id`, a
   `year`/`book`/`chapter` (this creates a slider point if one doesn't exist yet), the `bobIds`
   involved, a `type`, an optional `locationId`, and a description. Keep `(book, chapter)`
   consistent with story order — that is the canonical ordering.
2. **Location intervals** — append to `src/data/locationIntervals.ts`. For a stationed stretch set
   `status: 'stationed'` and `locationId`; for travel set `status: 'in-flight'` with `originId`
   and `destinationId`. Use `to: null` for "still there as of the latest data". Adjacent intervals
   should share their boundary point; the later interval wins at the boundary.

## Adding Bobs and star systems

- **Bobs** — add to `src/data/bobs.ts` with `parentId` pointing at the cloning Bob, the right
  `generation`, and `firstAppears` set to the clone event's point. Then give the new Bob at least
  one location interval starting at that point.
- **Star systems** — add to `src/data/starSystems.ts`. Coordinates are approximate and fictional
  (roughly light-years, Sol at the origin, +x east / +y north on the map) — edit freely; the map
  scales them by a constant in `GalaxyMap.tsx`.

## Current limitations

- Only Book 1 is seeded; later books (and their Bobs, systems, and battles) are not in the data.
- Years, months, and chapter numbers are approximate where the books don't state them.
- Star coordinates are fictional approximations, not real astrometry.
- No spoiler-range setting yet — all seeded data is always visible. The wiki flags spoilers
  through Book 5, so a "max book" filter is a natural next step.
- Travel paths are straight lines with linear calendar-time interpolation (no acceleration
  profiles).
- The clone tree is shown via lineage highlighting and the info panel, not as a separate
  family-tree view.
