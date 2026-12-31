# Implementation Plan: New calendar form opens empty

**Branch**: `006-empty-new-calendar-form` (code); documents on `spec-kit` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

After a calendar is created, the app remembers that the «+ New» form has done its job. The next time
the «+ New» curtain opens, the old form is replaced by a fresh one before it is drawn, so it opens
empty with the profile's currency (spec FR-001 – FR-003). Until then the closing form is not
touched, so nothing disappears in front of the person (FR-005), and without a created calendar the
form is never replaced (FR-004). No timers, no database change, no new screen element, no new text.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Vite 8

**Primary Dependencies**: none new

**Storage**: none; the form lives in memory only, as today

**Testing**: Playwright (`tests/e2e`, desktop and mobile, mocked Supabase). No new Vitest test: the
feature adds no calculation or rule that exists apart from the screen (research R5)

**Target Platform**: modern browsers, desktop and mobile (https://stillgot.vercel.app)

**Project Type**: single-page web app

**Performance Goals**: no visible change; the curtain animation stays as it is

**Constraints**: the clearing is never seen (FR-005); looks and texts unchanged (FR-007)

**Scale/Scope**: a few lines in `src/App.tsx`, one test file, the test mock; spec «Product
description» updated

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Facts, not decisions | Not affected | Pass |
| II. Design system only | No new component or token | Pass |
| III. One primary action | «Create calendar» stays the only one | Pass |
| IV. Calendar fits the screen | Layout untouched; tests on desktop and mobile | Pass |
| V. Accessibility | Same fields and labels; the closed form stays unreachable, as today | Pass |
| VI. No hard-coded text | No new text | Pass |
| VII. Privacy | Nothing new is stored or sent | Pass |
| VIII. Zero budget | Nothing new to pay for | Pass |
| IX. Quality gates | Screen tests for every user story; branch + PR | Pass |
| X. Designer decides | The three rules were set by the designer on 2026-12-31 | Pass |

Post-design re-check (after Phase 1): unchanged — all pass.

## Project Structure

### Documentation (this feature)

```text
specs/006-empty-new-calendar-form/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1–R5
├── data-model.md        # life of the form
├── quickstart.md        # how to check it
├── checklists/requirements.md
└── tasks.md             # next step: /speckit-tasks
```

No `contracts/`: nothing outside the app changes.

### Source Code (repository root)

```text
src/
└── App.tsx              # Calendars: remember a created calendar, give «+ New» a fresh form on opening

tests/e2e/
├── mock-supabase.ts           # a created calendar appears in the next load, as in the real database
└── new-calendar-empty.spec.ts # NEW: US1–US3

specs/001-baseline-current-behaviour/spec.md   # «New calendar form», success state (FR-009)
docs/roadmap.md                                # item 7
```

**Structure Decision**: single web app, same folders as before. `NewPack.tsx` and `Curtains.tsx` need
no change: the form already starts empty when it is new, and the curtains do not need to know about it.

## Complexity Tracking

None.
