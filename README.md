# Bobiverse Galaxy Timeline

An interactive galaxy map for the [Bobiverse](https://bobiverse.fandom.com/wiki/Timeline) book
series. Pick a point in the story timeline and the map shows where every known Bob/replicant is:
stationed at a star system, in flight between systems (interpolated along the route), or
unknown/off-map. Clicking a Bob or system opens a detail panel with lineage and event history.

Timeline data is seeded from the
[Bobiverse fandom wiki timeline](https://bobiverse.fandom.com/wiki/Timeline) as local structured
data files — nothing is scraped at runtime. The seed covers all five books in full (353 chapter
events, 2016–2345). Book 4 (*Heaven's River*) is split into two parts whose chapter numbering
restarts, so its timeline points carry a `part` field (shown as "Book 4 · Pt 2" in the UI).

**Spoiler cap**: the "Spoilers ≤ Book" selector in the header hides all timeline points, events,
replicants, and star systems from books beyond the selected one. It defaults to Book 2 and
persists in `localStorage`. Note that the data files themselves (and parts of this README)
contain spoilers through Book 5. The cap is a convenience filter, **not a security boundary**:
all five books of data are included in the static JavaScript bundle and the filtering happens in
the browser, so anyone inspecting the page source or DevTools can see everything.

## Features

### Map and navigation
- **Entity kinds** — Bob replicants, humans, and aliens each render in a distinct colour on the map. The info panel shows a "Type" field for every entity.
- **Name aliases** — names track where you are in the story (e.g. Riker is shown as Will once you reach Book 4), never ahead of the spoiler cap, so early-book readers don't see future names.
- **Off-map gutter** — distant or uncharted systems (Jabberwocky, Centaurvania, …) are shown as labelled chips in a fixed right-edge gutter instead of being placed at fake galaxy coordinates.
- **Path trail** — selecting a Bob draws his travelled route on the map up to the current timeline point.
- **Follow camera** — the "Follow" toggle in the right panel keeps the selected Bob centred while you scrub or play the timeline.

### Right panel
- **Bob search** — a text box at the top of the right panel filters all Bobs by name; selecting a result centres the map on that Bob.
- **Family tree** — a "Family tree" tab (toggle with "Details") shows the full clone forest. Selecting a node syncs with the map and info panel.

### Timeline
- **Density markers** — a colour-coded tick track under the slider shows where events cluster, by type (clone, arrival, departure, battle, discovery, …).

### Accessibility and keyboard shortcuts
- **Keyboard nav** — `←` / `→` step one chapter at a time; `Space` plays/pauses the timeline; `Esc` clears the current selection.
- The SVG map has `role="img"` and a dynamic `aria-label`; all interactive controls are labelled for screen readers.

### Sharing
- **Shareable URLs** — the current timeline point, spoiler cap, and selected Bob/system are encoded in the URL hash. Copy the address bar to share or bookmark any moment.

## Running

```bash
npm install
npm run dev      # dev server (http://localhost:5173)
npm test         # unit tests (vitest)
npm run build    # production build to dist/
npm run lint
```

## Deployment

The app is a static, backend-free site, so the production `dist/` build can be hosted on
any static host. Vite's `base` is set to `./` (relative), so it works at a root domain or
a sub-path without changes.

A GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and publishes to GitHub
Pages on every push to `main`. To enable it: in the GitHub repo, go to **Settings →
Pages** and set **Source: GitHub Actions**. The site is then served at
`https://<user>.github.io/<repo>/`.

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

A `TimePoint` is `{ year, month?, book, part?, chapter }`. **Ordering is by in-universe date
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
exist, ids are unique, no `parentId` cycles, and every book/part's chapters run 1..max with no
gaps — derived dynamically, so a new book is checked automatically), so `npm test` catches most
data mistakes.

## Adding Bobs and star systems

- **Bobs** — add to `src/data/bobs.ts` with `parentId` pointing at the cloning Bob, the right
  `generation`, and `firstAppears` set to the clone event's point. Then give the new Bob at least
  one location interval starting at that point.
- **Star systems** — add to `src/data/starSystems.ts`. Coordinates are approximate and fictional
  (roughly light-years, Sol at the origin, +x east / +y north on the map) — edit freely; the map
  scales them by a constant in `GalaxyMap.tsx`.

## Current limitations

**Spoiler warning: the list below references events through Book 5.**

- Several journeys have no logged endpoint (Victor to Gamma Leporis, Marvin to Pi³ Orionis,
  Hal back to Gliese 54, Edwin and Monty to Sol) — those Bobs render near their origin on the
  route until arrival data is added.
- Bobs whose whereabouts the books leave open (Khan, Pete, Dopey, Sleepy, Hungry, Mulder,
  Icarus and Daedalus during their wormhole-network years, the virt-dwelling Bobs of Books 4–5)
  sit in the Unknown / Off-map list.
- Many later-book Bobs have unknown parentage and generation — the wiki doesn't name who cloned
  them; they show "Unknown" in the info panel.
- Remote activity via SCUT-controlled androids (e.g. the Book 5 Jabberwocky expedition) is
  mapped to the Bob's physical matrix location, with the event ring shown at the remote system.
- Off-galaxy locations (the wormhole network, Sagittarius A*, the Magellanic Clouds) are not on
  the map; Bobs there appear in the Unknown list.
- Star coordinates are fictional approximations, not real astrometry.
- Travel paths are straight lines with linear calendar-time interpolation (no acceleration
  profiles).

## License

Source code is licensed under the MIT License (see `LICENSE`).

The data files under `src/data/` are derived from the
[Bobiverse fandom wiki Timeline](https://bobiverse.fandom.com/wiki/Timeline) and are licensed
under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), matching the source wiki.
This is an unofficial, non-commercial fan project; the Bobiverse is the creation of Dennis E.
Taylor and this project is not affiliated with the author or Fandom.
