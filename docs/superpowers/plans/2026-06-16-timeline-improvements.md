# Bobiverse Timeline Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Nine improvements to the Bobiverse Galaxy Timeline app: a clone family-tree view, name aliases, an entity-kind distinction, Bob search + follow-camera + path trails, shareable URL state, an off-map/extragalactic gutter, timeline density markers, keyboard navigation/a11y, and label decluttering.

**Architecture:** The app stays data-driven. New domain facts go in `src/data/*` and `src/types.ts`; new pure logic goes in `src/utils/*` with Vitest unit tests; rendering changes go in the three components and `App.tsx`. The spoiler cap (`maxBook`) must continue to gate everything new.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, d3-zoom + d3-selection, plain CSS.

**Conventions (apply to every task):**
- No inline comments unless a non-standard pattern needs explaining (per repo CLAUDE.md).
- After each task: `npm test`, `npm run lint`, and `npm run build` must all pass.
- Commit at the end of each task with a conventional-commit message ending with the `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>` trailer.
- Everything new must respect the `maxBook` spoiler cap already wired through `App.tsx`.
- The repo is on branch `timeline-improvements`. Do not switch branches.

---

## File Structure

| File | Change |
|---|---|
| `src/types.ts` | Add `EntityKind`, `kind` on `Bob`, `aliases` on `Bob`, `region` on `StarSystem` |
| `src/data/bobs.ts` | Tag `kind` on every entity; add `aliases` to Riker |
| `src/data/starSystems.ts` | Add `region` to off-map systems; add extragalactic placeholder entries if needed |
| `src/utils/entities.ts` (new) | `nameAtPoint`, `isBob` helpers + tests |
| `src/utils/cloneTree.ts` (new) | `buildCloneTree` + tests |
| `src/utils/urlState.ts` (new) | `serializeState`/`parseState` + tests |
| `src/components/CloneTree.tsx` (new) | Family-tree panel |
| `src/components/GalaxyMap.tsx` | Entity-kind styling, path trails, follow-cam, off-map gutter, label declutter |
| `src/components/TimelineSlider.tsx` | Density markers, search box, keyboard nav |
| `src/components/InfoPanel.tsx` | Kind + alias-aware display |
| `src/App.tsx` | Wire search/follow/url-state/tree toggle |
| `src/App.css` | Styles for all new UI |
| `README.md` | Document new features |

---

## Task 1: Entity `kind` field (data-model honesty)

**Files:**
- Modify: `src/types.ts`
- Modify: `src/data/bobs.ts`
- Create: `src/utils/entities.ts`
- Create: `src/utils/entities.test.ts`
- Modify: `src/components/InfoPanel.tsx`
- Modify: `src/components/GalaxyMap.tsx`, `src/App.css`

**Problem:** Non-Bob replicants (humans replicated on death, alien replicants) live in the `bobs` array and render identically to Bobs. Add a `kind` so they can be styled and labeled honestly.

**Spec:**
1. In `src/types.ts` add `export type EntityKind = 'bob' | 'human' | 'alien';` and add a required field `kind: EntityKind;` to the `Bob` interface. (The interface name stays `Bob` — it is the replicant registry; do not rename it.)
2. In `src/data/bobs.ts` add `kind` to every entry. All entries are `kind: 'bob'` EXCEPT:
   - `henry` (Henry Roberts, Australian-probe replicant) → `'human'`
   - `bridget` (human replicated on death) → `'human'`
   - `theresa` (Quinlan replicant) → `'alien'`
   - `gunther` (Centaur replicant) → `'alien'`
3. Create `src/utils/entities.ts` with `export function isBob(entity: Bob): boolean` returning `entity.kind === 'bob'`. (This is the seam later tasks build on.)
4. Create `src/utils/entities.test.ts` (TDD: write first, watch fail) covering: a `'bob'` entity returns true; `'human'` and `'alien'` return false.
5. In `InfoPanel.tsx` bob-detail view, add a "Type" row showing the kind capitalized (Bob / Human / Alien). Keep the existing parent/generation/status rows.
6. In `GalaxyMap.tsx` give non-Bob markers a visually distinct style: add a CSS class per kind (`bob-kind-human`, `bob-kind-alien`) on the marker `<g>` or dot, and in `App.css` render humans and aliens with a different fill or a ring (e.g. humans a soft blue `#7fb3ff`, aliens a green `#67e8c9`), so they read as "not a Bob" at a glance. Bobs keep their existing stationed/flying colors. Keep it subtle and on-theme.

**Steps:** TDD the `isBob` util (test → fail → implement → pass), then make the data + component edits, then `npm test && npm run lint && npm run build`, then commit `feat: distinguish humans and aliens from bobs`.

---

## Task 2: Name aliases (renames across books)

**Files:**
- Modify: `src/types.ts`
- Modify: `src/data/bobs.ts`
- Modify: `src/utils/entities.ts` + `src/utils/entities.test.ts`
- Modify: `src/components/InfoPanel.tsx`, `src/components/GalaxyMap.tsx`

**Problem:** Some replicants are renamed in later books (Riker is called Will from Book 4 on). The app always shows the debut name.

**Spec:**
1. In `src/types.ts` add an optional field to `Bob`: `aliases?: { name: string; fromBook: number }[];`.
2. In `src/data/bobs.ts` add to the `riker` entry: `aliases: [{ name: 'Will', fromBook: 4 }]`. Do not invent other aliases — only this documented one.
3. In `src/utils/entities.ts` add:
   ```ts
   export function nameAtPoint(entity: Bob, maxBook: number): string
   ```
   It returns the alias with the highest `fromBook` that is `<= maxBook`, or the base `name` if none qualifies. The `maxBook` argument is the spoiler cap, so a reader capped at Book 2 still sees "Riker", while a reader at Book 4+ sees "Will". Sort/scan defensively; do not assume `aliases` is sorted.
4. TDD in `entities.test.ts`: Riker with `maxBook=2` → "Riker"; `maxBook=4` → "Will"; `maxBook=5` → "Will"; an entity with no aliases → base name at any cap.
5. Use `nameAtPoint(entity, maxBook)` for the displayed name in `InfoPanel.tsx` (the `<h2>` and any parent link label) and for marker labels in `GalaxyMap.tsx`. This means both components need `maxBook` passed in as a prop — add it to their props and thread it from `App.tsx`. The info-panel heading may show the base name in parentheses when an alias is active, e.g. `Will (formerly Riker)`.

**Steps:** TDD the util, thread `maxBook` prop, update displays, verify, commit `feat: show book-aware name aliases`.

---

## Task 3: Clone family-tree view

**Files:**
- Create: `src/utils/cloneTree.ts` + `src/utils/cloneTree.test.ts`
- Create: `src/components/CloneTree.tsx`
- Modify: `src/App.tsx`, `src/App.css`, `src/components/TimelineSlider.tsx` (toggle button)

**Problem:** Clone relationships are only shown via lineage highlighting and the parent link. With ~50 entities a dedicated tree is the natural companion to the map.

**Spec:**
1. Create `src/utils/cloneTree.ts`:
   ```ts
   export interface CloneTreeNode {
     bob: Bob;
     children: CloneTreeNode[];
   }
   export function buildCloneTree(bobs: Bob[]): CloneTreeNode[]
   ```
   Returns a forest: root nodes are entities whose `parentId` is null OR whose parent is not present in the input array (so spoiler-filtered lists still produce a valid forest with no orphans dropped). Children are sorted by `firstAppears` (use `compareTimePoints` from `utils/timeline`). Only `kind === 'bob'` entities with a `parentId` form parent links; humans/aliens (parentId null) appear as their own roots. Guard against cycles (defensive; data has none).
2. TDD `cloneTree.test.ts`: a small family (bob → bill → garfield, bob → riker) builds the right nesting; an entity whose parent is absent becomes a root; ordering by firstAppears holds; humans/aliens are roots.
3. Create `src/components/CloneTree.tsx`: renders the forest as a nested, indented list (not SVG). Props: `bobs: Bob[]` (already spoiler-filtered), `maxBook: number`, `selectedId: string | null`, `onSelect: (id) => void`. Each node shows `nameAtPoint(bob, maxBook)` and generation; clicking selects that Bob (same selection model as the map). The currently selected Bob is highlighted. Use the existing `--lineage`/`--accent` theme colors. Non-Bobs may show a small kind tag.
4. In `App.tsx`, add a view toggle so the right-hand area can switch between the InfoPanel and the CloneTree (e.g. a small segmented control or a "Family tree" toggle button in the header via `TimelineSlider`). The tree must use the spoiler-filtered `visibleBobs`. Selecting a Bob in the tree drives the same `selection` state the map uses, so the map highlights it too.
5. Style in `App.css` consistent with the dark dashboard.

**Steps:** TDD the tree util, build the component, wire the toggle, verify, commit `feat: clone family-tree view`.

---

## Task 4: Bob search + follow-camera + path trail

**Files:**
- Modify: `src/components/TimelineSlider.tsx` (or a new small `SearchBox` in App header), `src/App.tsx`, `src/components/GalaxyMap.tsx`, `src/App.css`

**Problem:** 50 entities is too many to find by eye, and scrubbing the timeline loses track of any one character.

**Spec:**
1. **Search:** Add a text input (header area) that filters `visibleBobs` by case-insensitive substring of `nameAtPoint`. Show a small dropdown/list of matches; selecting one sets `selection` to that Bob. Keep it lightweight — no fuzzy lib.
2. **Follow-camera:** Add a "Follow" toggle that is enabled only when a Bob is selected. When on, the map keeps the selected Bob roughly centered as the timeline point changes. Implement by computing the selected Bob's current map position (reuse the resolution already done for markers) and applying a d3-zoom transform that translates so that point is centered, preserving the current zoom scale. When Follow is off, leave the transform under user control as today.
3. **Path trail:** When a Bob is selected, draw its full traveled path *up to the current point* as a polyline through the systems it has occupied (from its `locationIntervals`), distinct from the faint generic flight lines (e.g. brighter, the lineage color). Compute the ordered list of systems/positions the Bob has been at or before the current point. In-flight legs end at the interpolated current position. This is selection-scoped, not all-Bobs.
4. Search and follow must respect the spoiler cap (only `visibleBobs`, only `visibleSystems`).

**Notes for implementer:** The position math already exists in `GalaxyMap.tsx` (the `px()` projection and the in-flight interpolation). Factor the per-Bob position computation so both the marker render and the trail/follow can use it; if that means extracting a small helper, do so within `GalaxyMap.tsx` (don't create new files unless it stays cleaner). If the follow-cam math against d3-zoom proves fiddly, report DONE_WITH_CONCERNS rather than guessing.

**Steps:** Implement search, then trail, then follow-cam. Verify build/lint/test. Commit `feat: bob search, follow-camera, and path trail`.

---

## Task 5: Shareable URL state (deep-linking)

**Files:**
- Create: `src/utils/urlState.ts` + `src/utils/urlState.test.ts`
- Modify: `src/App.tsx`

**Problem:** No way to bookmark or share "this moment."

**Spec:**
1. Create `src/utils/urlState.ts`:
   ```ts
   export interface AppUrlState {
     book: number;
     part?: number;
     chapter: number;
     maxBook: number;
     selection: { kind: 'bob' | 'system'; id: string } | null;
   }
   export function serializeState(state: AppUrlState): string  // returns a hash string WITHOUT leading '#'
   export function parseState(hash: string): Partial<AppUrlState> | null  // tolerant of missing/garbage
   ```
   Use `URLSearchParams` (e.g. `b`, `p`, `c`, `max`, `selKind`, `selId`). `parseState` must never throw — return null or a partial on bad input.
2. TDD `urlState.test.ts`: round-trip (serialize then parse yields equivalent state); parse of empty string → null; parse of garbage → null or safe partial; selection null omitted from the string and parsed back as null; part optional.
3. In `App.tsx`: on mount, read `window.location.hash` and, if it parses, initialize `point` (via `pointForBookChapter`), `maxBook`, and `selection` from it (URL overrides the localStorage default for `maxBook`). On change of point/maxBook/selection, update `window.location.hash` via `history.replaceState` (do not push new history entries on every scrub). Guard all `window`/`history` access for the SSR-rendered test (`typeof window !== 'undefined'`).
4. Keep the existing `localStorage` maxBook behavior as the fallback when there is no URL state.

**Steps:** TDD the util, wire App, verify (including the existing App render test still passes), commit `feat: shareable url state`.

---

## Task 6: Off-map / extragalactic gutter

**Files:**
- Modify: `src/types.ts`, `src/data/starSystems.ts`, `src/components/GalaxyMap.tsx`, `src/App.css`

**Problem:** Late-book locations that aren't on a 2D stellar map (wormhole network, galactic core, etc.) currently make their Bobs fall into the Unknown list, which conflates "we don't know" with "off the map."

**Spec:**
1. In `src/types.ts` add optional `region?: 'galaxy' | 'offmap'` to `StarSystem` (default treated as `'galaxy'`).
2. In `src/data/starSystems.ts`, tag systems that are not part of the local stellar neighborhood map as `region: 'offmap'`. Based on the data, `jabberwocky` and `centaurvania` are distant/uncharted (currently `type: 'unknown'`); tag those `'offmap'`. Leave the named local stars as galaxy. Do NOT invent coordinates for truly placeless locations — those remain absent and their Bobs stay Unknown (that is correct).
3. In `GalaxyMap.tsx`, render `offmap` systems in a fixed gutter strip along one edge of the SVG (e.g. a labeled "Deep space / off-map" column on the right inside the zoom group or as a fixed overlay), as labeled chips rather than positioned stars. Bobs stationed at an offmap system cluster by that chip. Clicking an offmap chip selects the system like any other.
4. The gutter and its chips must respect the spoiler cap and the "labels" filter where sensible.

**Notes:** This is the most layout-sensitive task. Keep the gutter visually distinct and non-overlapping with the main map. If a fixed overlay (outside the zoom transform) is cleaner than living inside the zoomed `<g>`, prefer that. If the approach proves ambiguous, report DONE_WITH_CONCERNS describing what you chose.

**Steps:** Implement, verify, commit `feat: off-map gutter for extragalactic locations`.

---

## Task 7: Timeline density markers

**Files:**
- Modify: `src/components/TimelineSlider.tsx`, `src/App.tsx` (pass data if needed), `src/App.css`

**Problem:** The slider gives no sense of where events cluster.

**Spec:**
1. Under (or overlaid on) the range input, render a thin track of tick marks — one per timeline point — positioned proportionally to its index (the slider is index-based, so even spacing per point is correct and matches the thumb). Color or height each tick by the event `type` of the event(s) at that point (reuse the event-type colors already in `App.css`: clone, arrival, departure, battle, discovery, etc.), or at minimum show book boundaries as labeled bands.
2. Clicking a tick jumps to that point (optional but nice; if trivial with the existing `onIndexChange`, include it).
3. Must reflect only the spoiler-filtered points already passed to the slider (`points` prop).
4. Keep it subtle; do not crowd the existing year/chapter readout.

**Steps:** Implement, verify, commit `feat: timeline density markers`.

---

## Task 8: Keyboard navigation + accessibility

**Files:**
- Modify: `src/App.tsx`, `src/components/TimelineSlider.tsx`, `src/components/GalaxyMap.tsx`

**Problem:** No keyboard control; SVG lacks a11y affordances.

**Spec:**
1. Global keyboard handlers (attach in `App.tsx` via a `useEffect` on `window`, cleaned up on unmount; ignore events when focus is in an input/select/textarea):
   - Left/Right arrows: previous/next timeline point (clamp at ends).
   - Space: toggle play/pause.
   - `Escape`: clear selection.
2. Accessibility: give the map `<svg>` `role="img"` and an `aria-label` describing the current point (e.g. "Galaxy map at 2145, Book 1 Chapter 17"). Add `aria-label`s to the icon-only buttons (◀ ▶ play) if not already present. Ensure interactive map elements are not keyboard traps. Add `aria-pressed` to the toggle buttons (filters, follow, tree) where appropriate.
3. Do not break existing mouse/d3-zoom behavior.

**Steps:** Implement, verify, commit `feat: keyboard navigation and accessibility`.

---

## Task 9: Label declutter + final verification + README

**Files:**
- Modify: `src/components/GalaxyMap.tsx`, `src/App.css`, `README.md`

**Problem:** With 20+ systems at hand-placed coordinates, labels may overlap at default zoom; and the README must document all the new features.

**Spec:**
1. **Label declutter:** Reduce label overlap on the galaxy map. Acceptable approaches (pick one, keep it simple): scale label visibility with zoom (show system labels always but Bob labels only when zoomed in past a threshold, using the existing d3-zoom transform `k`); or render labels with a subtle halo/background (already partially done) and nudge obviously-colliding system labels. Do not implement a full force-directed label layout — YAGNI. The goal is "readable at default zoom," not "provably collision-free."
2. **README:** Update `README.md` to document: the family-tree view, search/follow/trail, shareable URL links, the off-map gutter, density markers, keyboard shortcuts, and the entity-kind/alias distinctions. Keep the existing spoiler-warning conventions (the limitations section references Book 5 — keep the warning line).
3. **Final verification:** Run `npm test`, `npm run lint`, `npm run build`. Then start the dev server (`npm run dev` in background) and confirm it serves HTTP 200 and the built bundle loads, then stop it. Report the verification output.

**Steps:** Implement declutter, update README, run full verification, commit `feat: label declutter and docs`.

---

## Self-Review (controller, after writing this plan)

- **Coverage:** All nine suggestions map to tasks 1–9. ✓
- **Dependencies:** kind (1) → aliases (2) → tree (3) is correctly ordered; search/follow (4) uses nameAtPoint from (2); url-state (5) and the rest are independent. ✓
- **Type consistency:** `nameAtPoint(entity, maxBook)`, `buildCloneTree(bobs)`, `serializeState/parseState`, `EntityKind`, `region` used consistently across tasks. ✓
- **Spoiler cap:** Every UI task restates the `maxBook` gating requirement. ✓
