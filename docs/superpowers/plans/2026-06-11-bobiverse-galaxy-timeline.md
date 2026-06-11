# Bobiverse Galaxy Timeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An interactive 2D galaxy map showing where every known Bob/replicant is at a user-selected point in the Bobiverse timeline, seeded with Book 1 data.

**Architecture:** Pure data-driven React + TypeScript SPA. All story knowledge lives in `/src/data/*` files; rendering and lookup logic never hard-codes story facts. Core logic (timeline ordering/comparison, active-location resolution, in-flight interpolation, lineage) lives in pure functions under `/src/utils/`, unit-tested with Vitest. The map is React-rendered SVG with d3-zoom for pan/zoom.

**Tech Stack:** React 18, TypeScript, Vite, Vitest, d3-zoom + d3-selection, plain CSS (dark space theme).

**Timeline model decisions (locked in):**
- A `TimePoint` is `{ year, month?, book, chapter }`. Ordering is by `(book, chapter)` primarily — chapters are the canonical story order — with `(year, month)` as tiebreaker/display.
- The slider moves over the **ordered, deduplicated list of TimePoints derived from `timelineEvents`** (not raw years).
- `LocationInterval.to` is nullable: `null` = ongoing/open-ended.
- Active interval for Bob B at point T = interval with the **latest `from` ≤ T** among B's intervals where `(to == null || T ≤ to)`. No match → status `unknown` → "Unknown / Off-map" list. Never crash.
- In-flight fraction = numeric interpolation on `year + monthIndex/12`, clamped to [0,1].
- Seed years/chapters are approximate where the books are vague; data files carry a header comment saying they are editable seed data sourced from the fandom wiki timeline.

---

## File Structure

| File | Responsibility |
|---|---|
| `src/types.ts` | All shared domain types |
| `src/data/starSystems.ts` | Star system nodes with fictional 2D coords |
| `src/data/bobs.ts` | Replicant registry + clone parentage |
| `src/data/timelineEvents.ts` | Ordered story events (drive the slider) |
| `src/data/locationIntervals.ts` | Where each Bob is, over time |
| `src/utils/timeline.ts` | TimePoint compare/sort, timeline point list, events-up-to-point, descendants |
| `src/utils/interpolation.ts` | Active-location resolution, in-flight position, cluster offsets |
| `src/components/GalaxyMap.tsx` | SVG map: systems, bobs, travel paths, zoom |
| `src/components/TimelineSlider.tsx` | Slider + prev/next + play/pause + filters |
| `src/components/InfoPanel.tsx` | Side panel for selected Bob / system |
| `src/App.tsx` | State wiring (selected point, selection, filters) |
| `src/App.css`, `src/index.css` | Dark sci-fi theme |
| `src/utils/*.test.ts` | Vitest unit tests |
| `README.md` | Run / extend / limitations |

## Tasks

### Task 1: Scaffold
- [x] `npm create vite@latest . -- --template react-ts` inside `bobiverse-tracker`
- [x] `npm i d3-zoom d3-selection && npm i -D vitest @types/d3-zoom @types/d3-selection`
- [x] Add `"test": "vitest run"` script; verify `npm run build` passes
- [x] Commit `chore: scaffold vite react-ts app`

### Task 2: Types + data files
- [x] Write `src/types.ts`: `StarSystem`, `Bob`, `TimePoint`, `TimelineEvent`, `LocationInterval`, `EventType`, `IntervalStatus`, `ResolvedBobLocation`
- [x] Write the four data files with Book 1 seed data (see Seed Data table below)
- [x] `npx tsc --noEmit` passes; commit `feat: domain types and book 1 seed data`

### Task 3: utils/timeline.ts (TDD)
- [x] Failing tests in `src/utils/timeline.test.ts`: `compareTimePoints` (book beats year, chapter within book, equality), `sortTimelinePoints` dedup+order, `eventsUpTo`, `descendantsOf` (transitive), `lineageOf` (self + ancestors + descendants)
- [x] Run tests, watch fail. Implement. Run tests, pass. Commit `feat: timeline ordering and lineage utils`

### Task 4: utils/interpolation.ts (TDD)
- [x] Failing tests in `src/utils/interpolation.test.ts`: `resolveBobLocations` (stationed, in-flight, before-first-interval → unknown, open-ended interval, boundary point belongs to later interval), `inFlightPosition` fraction clamped, `clusterOffsets` spreads N points on a circle
- [x] Run fail → implement → pass. Commit `feat: location resolution and interpolation utils`

### Task 5: Components + app shell
- [x] `TimelineSlider.tsx`: range input over `sortTimelinePoints(events)` indices; shows year/month/book/chapter/description of current point; ◀ ▶ buttons; play/pause via `setInterval` (~1.2s/step, stops at end); filter toggles (paths, lineage-only, labels, events)
- [x] `GalaxyMap.tsx`: SVG, d3-zoom on a `<g>`; renders systems (type-coloured circles + labels), faint travel path lines for in-flight bobs, bob dots (cluster offsets around systems, interpolated along path when in flight), click handlers, hover tooltips via `<title>`
- [x] `InfoPanel.tsx`: bob view (name, parent, generation, status, events up to point) and system view (bobs present); unknown/off-map list always visible
- [x] `App.tsx` wires state; dark theme CSS; radial-gradient starfield background
- [x] `npm run build` + `npm test` pass; verify in dev server. Commit `feat: galaxy map, timeline slider, info panel`

### Task 6: README + polish
- [x] README: run instructions, how to add timeline data / bobs / systems, limitations (approximate dates, Book 1 only, no spoiler-range setting yet)
- [x] Final `npm run build && npm test`; commit `docs: readme`

## Seed Data (Book 1, approximate years where books are vague)

Systems (ly-scale fictional coords, Sol at origin): sol(0,0), alpha-centauri(4,3), epsilon-eridani(-10,3), epsilon-indi(-8,-8), omicron2-eridani(-14,-5), delta-eridani(-25,12), beta-hydri(-18,-16).

Bobs: bob(gen0), riker/bill/milo/mario (gen1, parent bob, 2145), garfield (gen2, parent bill, ~2158), calvin/goku/linus (gen2, parent bill, ~2163).

Key intervals: bob Sol→stationed until 2133 launch; in-flight 2133–2144 → Epsilon Eridani 2144–2145 → in-flight to Delta Eridani 2145–2165 → stationed (open). riker in-flight EE→Sol 2145–2157 → Sol (open). bill EE 2145 (open). milo in-flight EE→Omicron² 2145–2158 → stationed (open). mario in-flight EE→Beta Hydri 2145–2169 → stationed (open). garfield EE 2158 (open). calvin+goku EE 2163–2165 → in-flight to Alpha Centauri 2165–2178 → stationed (open). linus EE 2163–2165 → in-flight to Epsilon Indi 2165–2175 → stationed (open).

Events: 2016 cryo signup (Sol, b1c1), 2133 reanimation (Sol, b1c2), 2133 launch (b1c8), 2144 arrival EE (b1c14), 2145 clone riker/bill/milo/mario (b1c17), 2145 departures (riker b1c19, bob b1c20, milo b1c20, mario b1c20), 2157 riker arrives Sol (b1c28), 2158 milo arrives Omicron² (b1c30), 2158 bill creates garfield (b1c32), 2163 bill creates calvin/goku/linus (b1c40), 2165 calvin/goku/linus depart (b1c42), 2165 bob arrives Delta Eridani (b1c44), 2169 mario arrives Beta Hydri (b1c50), 2175 linus arrives Epsilon Indi (b1c56), 2178 calvin/goku arrive Alpha Centauri (b1c58).
