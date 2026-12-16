# Implementation Plan: Sessions pass automatically

**Branch**: `004-sessions-pass-automatically` (code); documents on `spec-kit` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

A session's state («Passed» / «Planned») stops being a value fixed at scheduling time and becomes a
fact worked out from its date and time against the device clock: a session is over at its end
time, else its start time, else at midnight after its day (spec FR-001 – FR-003). One small pure
function decides the state; every place that reads sessions (own calendars, «All», the shared
page) gets the state from it, and the open page works the states out again when the person comes
back to it. No database change, no new screen element, no new text.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Vite 8

**Primary Dependencies**: supabase-js (unchanged use), Tailwind CSS 4 (no new classes needed)

**Storage**: Supabase Postgres, table `sessions` — no migration. The column `status` stays as it is
and is still filled when a session is scheduled, but the interface no longer reads it (research R2)

**Testing**: Vitest (`tests/unit`) for the rule; Playwright (`tests/e2e`, desktop and mobile, mocked
Supabase, fixed browser clock) for the screens

**Target Platform**: modern browsers, desktop and mobile (https://stillgot.vercel.app)

**Project Type**: single-page web app

**Performance Goals**: no visible change; the rule is a date comparison per session (a person has
tens of sessions)

**Constraints**: device clock decides «now» (spec FR-003); free plans only; texts unchanged

**Scale/Scope**: 1 new small module, changes in `src/data.ts` and `src/App.tsx`; spec «Product
description» updated

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Facts, not decisions | The counters show what really happened; nothing reminds or decides | Pass |
| II. Design system only | Existing passed / planned day looks and labels; no new component | Pass |
| III. One primary action | No screen gets a new button | Pass |
| IV. Calendar fits the screen | Layout untouched; screen tests on desktop and mobile | Pass |
| V. Accessibility | Same colours and texts as today (contrast unchanged) | Pass |
| VI. No hard-coded text | No new text. The existing hard-coded «Passed» / «Planned» labels are not touched, so the gap is not widened (backlog: three languages) | Pass |
| VII. Privacy | Shared page reads the same data as today through `get_shared_pack` | Pass |
| VIII. Zero budget | Nothing new to pay for | Pass |
| IX. Quality gates | Unit tests for the rule, screen tests for every place states show; branch + PR | Pass |
| X. Designer decides | Rule and edge cases decided by the designer on 2026-12-16 (spec Clarifications) | Pass |

Post-design re-check (after Phase 1): unchanged — all pass. No complexity to justify.

## Project Structure

### Documentation (this feature)

```text
specs/004-sessions-pass-automatically/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1–R6
├── data-model.md        # Session state rule
├── quickstart.md        # how to check it
├── checklists/requirements.md
└── tasks.md             # next step: /speckit-tasks
```

No `contracts/`: nothing outside the app changes. `get_shared_pack` keeps returning the same fields
(see `specs/003-session-and-friendly-errors/contracts/get-shared-pack.md`).

### Source Code (repository root)

```text
src/
├── sessionState.ts      # NEW: sessionStatus(session, now) and withStatusesAt(packs, now)
├── data.ts              # toPack takes the state from sessionStatus; scheduleSessions writes it too
└── App.tsx              # own calendars and shared page work the states out again on return

tests/
├── unit/session-state.test.ts        # NEW: the rule, all edge cases
└── e2e/session-state.spec.ts         # NEW: counters, day look, labels, «All», shared page, return

specs/001-baseline-current-behaviour/spec.md   # Edge Case and «set once» rule updated (FR-010)
docs/roadmap.md                                # item 12 in progress; item 4 done
CLAUDE.md                                      # design decision line about states
```

**Structure Decision**: single web app, same folders as before. The rule gets its own file so it
can be tested alone and used by every view; `Schedule.tsx`, `Share.tsx` and the grid keep reading
`session.status` as today and need no change.

## Complexity Tracking

None.
