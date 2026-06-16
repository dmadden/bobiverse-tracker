# Code Review: bobiverse-tracker (full codebase)

**Date:** 2026-06-16
**Reviewers:** 7 local Claude agents: security, architecture, ops, code-quality, devils-advocate, testing, requirements
**Scope:** entire codebase (src/, scripts/, config, docs)

## Summary

A well-architected static SPA with a clean data/logic/UI separation, strong spoiler-gating, and a solid utility test suite. No P0 crashes were found under current seeded data. The two most important themes are: (1) several visible rendering bugs at Book 5 — an off-map trail that renders into the wrong part of the SVG, a `<svg><title>` that produces a React array-children warning in production, and a blank info panel for URL-restored out-of-cap selections; and (2) the CI pipeline never runs `npm test`, meaning the existing data integrity guardrails never fire in production deployments. Seven P1 issues and twelve P2 issues follow.

---

## P0 — MUST FIX (0)

*No P0 findings. No hard crash exists on any common path with the current seeded data.*

---

## P1 — SHOULD FIX (7)

### P1-1: CI never runs `npm test` — data integrity tests are dead in production
**Consensus:** 4/7 perspectives
**Flagged by:** ops, devils-advocate, testing, requirements
**File:** `.github/workflows/deploy.yml` line 27

`npm run build` runs `tsc -b && vite build`, which type-checks but does not execute Vitest. `src/data/data.test.ts` verifies cross-references, chapter coverage, event IDs, and interval field consistency — the README explicitly calls these out as the main guard against bad data edits. A bad data edit that passes TypeScript but fails these tests ships silently to production.

**Fix:** Add a test step before the build step:
```yaml
- run: npm test
- run: npm run build
```

---

### P1-2: Trail polyline for off-map systems renders to wrong coordinates (visible bug at Book 5)
**Consensus:** 3/7 perspectives
**Flagged by:** architecture (as spoiler leak via accidental safety), devils-advocate, requirements
**File:** `src/components/GalaxyMap.tsx` line 224; `src/utils/trail.ts`

`buildTrail` returns raw `{x, y}` from `StarSystem`. `GalaxyMap` applies `projectXY(pt.x, pt.y)` to all trail points without checking `region`. Off-map systems (Jabberwocky `x=28,y=8`; Centaurvania `x=34,y=20`) project to `{x:948,y:222}` and `{x:1044,y:30}` respectively — inside or beyond the gutter overlay region (`GUTTER_X=850`). At Book 5, selecting Gunther (stationed at Centaurvania) renders a trail that points to coordinates covered by the gutter panel, not to the gutter chip. This is a visible rendering bug for any Book 5 user.

**Fix:** In the `trailPoints` memo in `GalaxyMap.tsx` (lines 221–226), substitute the gutter chip center for any off-map system:
```ts
const trailPoints = useMemo(() => {
  if (!selectedBobId) return null;
  const raw = buildTrail(selectedBobId, intervals, systemById, point);
  return raw.map((pt) => {
    const chipCenter = offmapChipCenterById.get(pt.systemId ?? '');
    return chipCenter ?? projectXY(pt.x, pt.y);
  });
}, [selectedBobId, intervals, systemById, point, offmapChipCenterById]);
```
This requires `buildTrail` to return `systemId` alongside coordinates, or a post-process step comparing coordinates against the offmap set via `systemById`.

---

### P1-3: `<svg><title>` receives JSX array children — React warning fires in production
**Consensus:** 1/7 perspectives (testing; directly verified in source)
**Flagged by:** testing
**File:** `src/components/GalaxyMap.tsx` lines 277–282

```tsx
<title>
  {name} —{' '}
  {m.resolved.status === 'in-flight' ? `in flight (…%)` : m.resolved.status}
</title>
```

This produces a `children` array. React logs: `"React expects the children prop of <title> tags to be a string… found an Array with length 4."` The warning appears every render in production. The smoke test passes because `renderToString` is lenient and `stderr` is not asserted.

**Fix:** Collapse to a template literal:
```tsx
<title>{`${name} — ${m.resolved.status === 'in-flight' ? `in flight (${Math.round((m.resolved.progress ?? 0) * 100)}%)` : m.resolved.status}`}</title>
```

---

### P1-4: URL-restored selection from beyond `maxBook` produces a permanently blank info panel
**Consensus:** 3/7 perspectives
**Flagged by:** devils-advocate, requirements, security (partially)
**File:** `src/App.tsx` lines 68–70 (`loadInitialState`)

`loadInitialState` validates `maxBook` against `seededBooks` but applies `parsed.selection` without checking whether the referenced bob/system is visible under the resolved `maxBook`. Example: `#max=2&selKind=bob&selId=gandalf` — Gandalf is a Book 4 Bob, not in `visibleBobs` at `maxBook=2`. `InfoPanel` receives `selection={id:'gandalf'}` but `bobById.get('gandalf')` returns `undefined`, so the panel shows nothing. The selection stays in React state and is written back to the URL every render, so refreshing reproduces the blank state indefinitely. The "Click a Bob…" placeholder only renders when `selection === null`, not when the bob is simply absent.

The interactive `handleMaxBookChange` already validates and clears out-of-cap selections (lines 127–134) — the same check is just missing at startup.

**Fix:** In `loadInitialState`, after resolving `maxBook` and `points`, validate `parsed.selection` against the visible bob/system sets:
```ts
const visibleBobIds = new Set(bobs.filter(b => b.firstAppears.book <= maxBook).map(b => b.id));
const visibleSystemIds = new Set(starSystems.filter(s => (s.firstBook ?? 1) <= maxBook).map(s => s.id));
const sel = parsed.selection;
const selection: Selection =
  sel === null || sel === undefined ? null :
  sel.kind === 'bob' && visibleBobIds.has(sel.id) ? sel :
  sel.kind === 'system' && visibleSystemIds.has(sel.id) ? sel :
  null;
```

---

### P1-5: `lineageOf` has no cycle guard — infinite loop on any `parentId` cycle in data
**Consensus:** 5/7 perspectives
**Flagged by:** security, architecture, code-quality, devils-advocate, testing
**File:** `src/utils/timeline.ts` lines 113–122

The `while (current !== null)` ancestor walk has no visited set. `buildCloneTree` in `cloneTree.ts` correctly uses a `visited` Set (and is covered by cycle tests); `lineageOf` and `descendantsOf` do not. A `parentId` cycle in `bobs.ts` (e.g., Bob A's `parentId = 'b'`, Bob B's `parentId = 'a'`) would hang the browser tab with no error. The data integrity test (`data.test.ts`) verifies that `parentId` references valid IDs but does not verify acyclicity.

**Fix:**
```ts
// lineageOf ancestor walk
const seen = new Set<string>([bobId]);
let current = byId.get(bobId)?.parentId ?? null;
while (current !== null) {
  if (seen.has(current)) break;
  seen.add(current);
  ancestors.push(current);
  current = byId.get(current)?.parentId ?? null;
}
```
Also add a cycle guard to `descendantsOf` (currently uses BFS without a visited set). Add a cycle-detection test to `data.test.ts`.

---

### P1-6: `nameAtPoint` uses `maxBook` (spoiler cap) not `point.book` (current chapter) for alias display
**Consensus:** 2/7 perspectives
**Flagged by:** devils-advocate, architecture (noted), requirements (noted)
**File:** `src/utils/entities.ts` lines 17–28; called in all components

With `maxBook=4` and the slider at Book 1 Chapter 30, Riker is labelled "Will" everywhere — map tooltip, search results, family tree, info panel. The README says aliases "update as you scrub the timeline," implying the alias should reflect where you *are* in the story, not the spoiler ceiling. A user actively reading Book 1 who has their cap set to Book 4 sees future names applied retroactively throughout the entire timeline.

The architecture review notes this is a deliberate design choice but flagged it; the devil's advocate and requirements perspectives both call it a stated-but-unmet expectation.

**Fix:** Pass `Math.min(point.book, maxBook)` instead of `maxBook` to `nameAtPoint` throughout the app. This makes aliases track the current chapter, with `maxBook` as the upper bound. Existing `nameAtPoint` unit tests would need updating to reflect the change.

---

### P1-7: `generate-events.py` does not escape backslashes or newlines in descriptions
**Consensus:** 2/7 perspectives
**Flagged by:** security, ops
**File:** `scripts/generate-events.py` lines 542, 558

The script escapes only apostrophes (`desc.replace("'", "\\'")`). A wiki cell containing a literal `\` (e.g., after stripping `<br/>` tags that leave `\n` sequences) produces an unintended JS escape sequence in the generated TypeScript. A cell with actual multi-line text would produce a broken string literal that fails `tsc`. Neither issue affects the currently committed file, but a future wiki edit could silently corrupt `timelineEvents.ts`.

**Fix:** Use JSON encoding for the value:
```python
import json
desc_safe = json.dumps(desc)[1:-1]  # JSON-escaped, strips outer quotes
print(f"    description: '{desc_safe}',")
```

---

## P2 — RECOMMENDED (12)

### P2-1: `generate-events.py` crashes mid-run and truncates `timelineEvents.ts` via stdout redirect
**Consensus:** 2/7 perspectives
**Flagged by:** security, ops
**File:** `scripts/generate-events.py`

The script is invoked as `python3 ... > src/data/timelineEvents.ts`. A `KeyError` or `FileNotFoundError` mid-run truncates the already-opened destination file to partial TypeScript. The resulting build failure says "SyntaxError in TypeScript" rather than revealing the real generator crash.

**Fix:** Write to a temp file and `os.replace()` on success:
```python
import tempfile, os
with tempfile.NamedTemporaryFile('w', suffix='.ts', delete=False, dir='src/data') as f:
    tmp = f.name
    # write to f
os.replace(tmp, 'src/data/timelineEvents.ts')
```
At minimum, add to README: "If the script crashes, run `git checkout src/data/timelineEvents.ts`."

---

### P2-2: `data.test.ts` chapter-count check is hardcoded — silently misses new books
**Consensus:** 3/7 perspectives
**Flagged by:** architecture, testing, requirements
**File:** `src/data/data.test.ts` lines 12–19

The "covers every chapter" test enumerates exact chapter counts per book as a hardcoded array. Adding Book 6 without updating this array means Book 6 is never checked — the test passes silently. This breaks the "adding a book = data-only change" contract.

**Fix:** Derive expected books dynamically:
```ts
const booksInData = [...new Set(timelineEvents.map(e => `${e.book}:${e.part ?? 0}`))];
for (const key of booksInData) {
  const [b, p] = key.split(':').map(Number);
  const evts = timelineEvents.filter(e => e.book === b && (e.part ?? 0) === p);
  const maxCh = Math.max(...evts.map(e => e.chapter));
  const present = new Set(evts.map(e => e.chapter));
  const missing = Array.from({length: maxCh}, (_, i) => i + 1).filter(ch => !present.has(ch));
  expect(missing, `book ${b}${p ? `-${p}` : ''}`).toEqual([]);
}
```

---

### P2-3: `data.test.ts` has no uniqueness check on bob IDs or star system IDs
**Consensus:** 1/7 perspectives
**Flagged by:** testing
**File:** `src/data/data.test.ts`

Event IDs are checked for uniqueness but bob and star system IDs are not. A duplicate bob ID silently breaks `resolveBobLocations` (Map construction discards the second entry) and `buildCloneTree`.

**Fix:**
```ts
it('has unique bob ids', () => {
  const ids = bobs.map(b => b.id);
  expect(new Set(ids).size).toBe(ids.length);
});
it('has unique star system ids', () => {
  const ids = starSystems.map(s => s.id);
  expect(new Set(ids).size).toBe(ids.length);
});
```

---

### P2-4: Spoiler cap is client-side only — not disclosed in the UI or README
**Consensus:** 2/7 perspectives
**Flagged by:** devils-advocate, requirements
**File:** README.md "Spoiler cap" section; `src/components/TimelineSlider.tsx` spoiler selector

The spoiler cap filters what the user *sees*; all five books of data are bundled in the JavaScript. A user who opens DevTools sees all Book 5 spoilers instantly. The UI implies protection that doesn't exist; the README only mentions this in a buried data-file caveat.

**Fix (option a — minimal):** Add one sentence to the README spoiler cap section: "Note: all data is included in the static bundle; the cap is enforced in the browser only." Optionally add a tooltip to the spoiler selector.
**Fix (option b — structural):** Split data into per-book static JSON files loaded lazily on demand.

---

### P2-5: Follow-camera silently no-ops for off-map Bobs with no user feedback
**Consensus:** 1/7 perspectives
**Flagged by:** devils-advocate
**File:** `src/components/GalaxyMap.tsx` lines 211, 240–242

`markersRef.current` is set to `galaxyMarkers` (the in-galaxy markers) via `useLayoutEffect`. Off-map markers are never stored there. `centerOnBob` searches only `markersRef.current`, so clicking "Follow" for an off-map Bob silently does nothing — the Follow button stays active (green) with no explanation.

**Fix:** Either disable the Follow button with a tooltip when the selected Bob is off-map, or include off-map chip coordinates in `markersRef.current` (suppressing the pan-to-gutter transform when the chip is found).

---

### P2-6: `setPlaying(false)` called inside a `setPoint` functional updater (React Compiler violation)
**Consensus:** 1/7 perspectives
**Flagged by:** architecture
**File:** `src/App.tsx` lines 142–149

```ts
setPoint((p) => {
  if (i >= timelinePoints.length - 1) {
    setPlaying(false);  // setState inside updater
    return p;
  }
  return timelinePoints[i + 1];
});
```

React's concurrent renderer forbids calling a second `setState` inside a functional-updater callback. The React Compiler is referenced in project docs; this pattern is the first to break under it.

**Fix:** Move the end-of-timeline check outside the updater — either in a separate `useEffect` watching `pointIndex`, or by using a `useRef` for playing state inside the interval callback.

---

### P2-7: `InfoPanel` rebuilds lookup Maps on every render without `useMemo`
**Consensus:** 2/7 perspectives
**Flagged by:** architecture, code-quality
**File:** `src/components/InfoPanel.tsx` lines 31–33

`bobById`, `systemById`, and `resolvedById` are reconstructed with `new Map(...)` on every render tick. This is inconsistent with `GalaxyMap` and `CloneTree` which use `useMemo` for the same pattern.

**Fix:** Wrap all three in `useMemo` with their respective prop arrays as dependencies.

---

### P2-8: `resolveBobLocations` is O(bobs × intervals) with no pre-index; runs every slider tick
**Consensus:** 2/7 perspectives
**Flagged by:** architecture, devils-advocate
**File:** `src/utils/interpolation.ts` lines 24–76; `src/App.tsx` line 155

For each Bob the function scans all intervals. At 78 Bobs × 106 intervals = ~8,268 comparisons per render, this is imperceptible today. Book 5 adds ~30 new Bobs; by Book 10 the product reaches ~100k+. The unfiltered global `locationIntervals` constant is passed, not a `maxBook`-filtered subset.

**Fix:** Pre-group intervals by `bobId` with a `Map<string, LocationInterval[]>` built once (or lazily in a memo). Also filter intervals by `maxBook` before passing to `resolveBobLocations` to prevent resolved entries referencing systems not in `visibleSystems`.

---

### P2-9: "Pick by year" navigation is documented but not implemented
**Consensus:** 1/7 perspectives
**Flagged by:** requirements
**File:** README.md line 3; `docs/wiki-proposal.md` line 23; `src/components/TimelineSlider.tsx`

Both the README intro and wiki-proposal say the user can "pick a point by year." The UI has Book and Ch inputs but no year input.

**Fix (minimal):** Update the README and wiki-proposal to say "by book and chapter" only.
**Fix (full):** Add a year `<input type="number">` that calls `onIndexChange(latestPointIndexAtOrBefore(points, { year: inputYear, book: 99, chapter: 99 }))`.

---

### P2-10: No repo-level license — CC BY-SA obligation from wiki data is unaddressed
**Consensus:** 1/7 perspectives
**Flagged by:** requirements
**File:** repository root; `docs/wiki-proposal.md` line 34

The wiki-proposal explicitly states "consistent with the wiki's CC BY-SA license." The fandom wiki is CC BY-SA 3.0; derivative works must carry a compatible license and attribution. There is no `LICENSE` file and the README does not state the data's license. Inline comments cite the wiki URL (good), but no machine-readable license exists.

**Fix:** Add a `LICENSE` file (CC BY-SA 4.0 is compatible with CC BY-SA 3.0 via ShareAlike). Add to README: "Data files are derived from the Bobiverse fandom wiki Timeline (CC BY-SA 3.0)."

---

### P2-11: `cancel-in-progress: true` can tear a live GitHub Pages deploy
**Consensus:** 1/7 perspectives
**Flagged by:** ops
**File:** `.github/workflows/deploy.yml` line 15

A second push to `main` while a deploy job is in the `deploy` step cancels that running deploy. GitHub Pages cancels are not atomic; visitors during the window get an undefined state.

**Fix:** Use `cancel-in-progress: false` (the default). Let an in-flight deploy finish; the newer commit's build will queue and deploy next.

---

### P2-12: GitHub Actions use mutable version tags, not pinned SHAs (supply-chain risk)
**Consensus:** 1/7 perspectives
**Flagged by:** security
**File:** `.github/workflows/deploy.yml` lines 21–29, 41

All five `uses:` references are mutable tags (`@v4`, `@v5`). These run with `pages: write` and `id-token: write` in the build context. A hijacked action would have write access to the deployed site.

**Fix:** Pin each action to its full commit SHA (e.g., `actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2`). Add `.github/dependabot.yml` with `package-ecosystem: github-actions` to automate updates.

---

## P3 — MINOR (8)

- **P3-1: `generate-events.py` raises `KeyError` for unmapped locations mid-stdout-redirect** — `scripts/generate-events.py` line 540. Can truncate the output file. Add argument validation and wrap in a `__main__` guard with a usage message. *(flagged by: security, ops)*

- **P3-2: `handleMaxBookChange` is not wrapped in `useCallback`** — `src/App.tsx` line 116. Recreated every render; every `TimelineSlider` render receives a new function reference, preventing `React.memo` optimization. Wrap with `useCallback([selection, handleSelect])`. *(flagged by: code-quality)*

- **P3-3: `loadInitialState` uses `useMemo` to call a side-effectful function** — `src/App.tsx` line 74. `useMemo` may run twice in React 18 Strict Mode. Use `useRef(loadInitialState()).current` instead. *(flagged by: code-quality)*

- **P3-4: `DEFAULT_MAX_BOOK = 2` is a hardcoded story fact in `App.tsx`** — `src/App.tsx` line 28. Move to `src/data/config.ts` or derive as `seededBooks[1]`. *(flagged by: architecture)*

- **P3-5: `systemName` helper is duplicated in `InfoPanel` and `CloneTree`** — `src/components/InfoPanel.tsx` line 35, `src/components/CloneTree.tsx` line 134. Extract to `src/utils/systems.ts`. *(flagged by: architecture)*

- **P3-6: `App.test.tsx` smoke test asserts `'CryoEterna'` (story content) not structure** — `src/App.test.tsx` line 10. Replace with `expect(html).toContain('Book 1')`. Also add `vi.spyOn(console, 'error')` assertion to catch the SVG title warning (P1-3) in CI. *(flagged by: testing, requirements)*

- **P3-7: `node-version: '20'` in CI is a floating major; no `.nvmrc` or `engines` field** — `.github/workflows/deploy.yml` line 24; `package.json`. Pin to `'20.19'` and add `"engines": { "node": ">=20.0.0" }`. *(flagged by: ops, security)*

- **P3-8: In-flight open-ended intervals (`to: null`) show 0% progress on the map marker** — `src/components/GalaxyMap.tsx` line 281; `src/utils/interpolation.ts` line 72. The `?? 0` masks a `null` progress, displaying "0%" for Bobs en-route to a final destination (Victor, Marvin, Edwin, Monty). Either document "0% = unknown" or suppress the percentage when `progress === null`. *(flagged by: code-quality, devils-advocate)*

---

## Positive Observations

- **Spoiler-cap gating is architecturally clean.** `maxBook` is computed once in `App`, propagated as pre-filtered arrays (`visibleBobs`, `visibleSystems`, `visibleEvents`), and components never re-filter raw data. `handleMaxBookChange` correctly clears out-of-cap selections on interactive change. `seededBooks` is derived from `timelineEvents` so the selector automatically gains new options when a book is added.

- **No `dangerouslySetInnerHTML` anywhere.** All data is rendered through React's text node mechanism or SVG attribute strings. Confirmed by exhaustive search across the full codebase.

- **`parseState` and URL handling are hardened.** The entire parse is wrapped in `try/catch`; `selKind` is enum-validated; numeric fields use `Number.isFinite`; `maxBook` is validated against `seededBooks` before use (preventing the `max=0` empty-array scenario flagged by ops — already mitigated).

- **`buildCloneTree` is cycle-safe** via a per-root `visited` Set, with thorough adversarial test coverage (pure cycles, self-referential nodes, mixed forests).

- **`compareTimePoints` uses calendar time as primary sort with `(book, part, chapter)` as tiebreaker** — the correct design for a universe where chapters are not strictly chronological within a book. Well-tested.

- **`data.test.ts` is a strong data-contract guardrail**, covering cross-references for all bobs, systems, events, and intervals. The pattern of pure utility functions receiving plain data (no class methods, no module-level state) makes virtually the entire util layer trivially testable without mocks.

- **`npm ci` in CI ensures lockfile reproducibility.** The `package-lock.json` is at `lockfileVersion: 3` with full integrity hashes on all 223 packages. `npm audit` is clean. No secrets in source; no external runtime network requests; all data is statically bundled.

- **`resolveBobLocations` never throws** — every Bob without a covering interval resolves to `{ status: 'unknown' }`. The boundary semantics (shared `from`/`to` belongs to the later interval) are handled correctly and tested explicitly.

- **`inFlightProgress` has a zero-duration guard** (`if (end <= start) return 0`) preventing division-by-zero for degenerate intervals.
