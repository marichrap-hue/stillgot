---
description: "Tasks for Sessions pass automatically"
---

# Tasks: Sessions pass automatically

**Input**: Design documents from `specs/004-sessions-pass-automatically/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [quickstart.md](quickstart.md)

**Tests**: Required — constitution principle IX. Vitest for the rule, Playwright for screens with
a fixed browser clock (research R6). Tests are written first and must fail before the change they
check.

**Organization**: grouped by user story of the spec: US1 a session turns «Passed» when it is over
(P1), US2 the same in «All» and on the shared page (P2).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1, US2

---

## Phase 1: Setup

**Purpose**: feature branch

- [X] T001 Create branch `004-sessions-pass-automatically` from `main` after the spec documents of this feature are merged into `main`; confirm `git config user.email` is the personal one (see CLAUDE.md)

---

## Phase 2: Foundational (blocks all stories)

**Purpose**: the rule itself, in one place (research R1)

- [X] T002 Write tests/unit/session-state.test.ts for `sessionStatus(session, now)` per data-model.md «Session state»: day before today → `done`; day after today → `planned`; today «10:00–11:00» at 10:59 → `planned`, at 11:00 → `done`; today start only «10:00» at 09:59 / 10:00; today end only «–11:00» at 10:59 / 11:00; today without time at 23:59 → `planned`, next day 00:00 → `done`; month and year boundaries (31 Dec → 1 Jan); and `withStatusesAt(packs, now)` replacing the state of every session of every pack without touching other fields. Run: tests fail (no module yet)
- [X] T003 Create src/sessionState.ts with `sessionStatus({ date, startTime, endTime }, now: Date): SessionStatus` and `withStatusesAt(packs: Pack[], now: Date): Pack[]` (research R1, R4; times compared as local device time, like `todayKey()` in src/data.ts). Run T002: passes

- [X] T004 Make the existing screen tests independent of the time they run (analysis H1): in tests/e2e/shared-view.spec.ts and tests/e2e/session-word.spec.ts fix the browser clock with `page.clock.setFixedTime` at 12:00 of a fixed date (e.g. 16 Dec 2026) and use that date instead of `today()` for the mocked sessions, so «18:00 Planned» and «09:00 Passed» stay true whenever the tests run. Run: they pass before and after T008

**Checkpoint**: the rule is tested on its own; old screen tests no longer depend on the real clock.

---

## Phase 3: User Story 1 — A planned session turns «Passed» when it is over (Priority: P1) 🎯 MVP

**Goal**: in a single calendar, counters, day look, labels and the day popover follow the rule,
also for sessions stored as `planned` before this feature.

**Independent Test**: with a fixed browser clock and a mocked session stored as `planned` on a past
date, the calendar counts it in Passed, the day is warm grey and the label says «Passed».

### Tests for User Story 1

- [X] T005 [US1] In tests/e2e/mock-supabase.ts change `todayCell(page)` to `dayCell(page, date)` that takes the date explicitly (update its callers); new tests never use `today()`, only fixed dates (analysis I1). Then write tests/e2e/session-state.spec.ts, part «single calendar», with `page.clock` fixed to 16 Dec 2026 and sessions mocked through tests/e2e/mock-supabase.ts with `status: 'planned'` (to prove the stored value is ignored): (a) 2 sessions on 10 Dec, paid 10 → counters Passed 2 · Planned 0 · Not scheduled 8, day 10 has the passed look (`bg-passed`), labels «Passed», day popover lists «Passed» (spec US1 1–3, FR-006, FR-008); (b) today «10:00–11:00» at 10:30 → «Planned», black day; at 11:00 → «Passed», grey day (US1 4, 8); (c) today «10:00» only and «–11:00» only at 11:00 → «Passed» (US1 5–6); (d) today without time at 23:00 → «Planned» (US1 7); (e) today 10:00–11:00 and 18:00 at 15:00 → day stays black, first «Passed», second «Planned» (US1 8). Run: tests fail
- [X] T006 [P] [US1] Add to tests/e2e/session-state.spec.ts, part «schedule and edit» (spec Clarifications, FR-007): at 15:00 schedule a session today «10:00–11:00» → the POST to `/rest/v1/sessions` sends `status: 'done'` and after reload it shows «Passed»; edit a passed session today to «18:00–19:00» → after reload it shows «Planned». Run: tests fail
- [X] T007 [P] [US1] Add to tests/e2e/session-state.spec.ts, part «page left open» (spec Edge Cases, research R4): open at 10:30 with today «10:00–11:00» → «Planned»; move the clock to 11:05 and fire `visibilitychange` (page becomes visible) → «Passed» and counters updated, with no new GET to `/rest/v1/packs`. Run: tests fail

### Implementation for User Story 1

- [X] T008 [US1] In src/data.ts: `toPack` sets each `Session.status` from `sessionStatus(…, new Date())` instead of the stored value (data-model.md «Session.status» no longer read); `scheduleSessions` writes `status` from `sessionStatus` for each date with the given times (research R2); `updateSessionTime` unchanged. Run T005 (a–e), T006: pass
- [X] T009 [US1] In src/App.tsx `Calendars`: when the page becomes visible again (`visibilitychange`) or the window gets focus, `setPacks((p) => p && withStatusesAt(p, new Date()))`; remove the listeners on unmount. Run T007: passes

**Checkpoint**: User Story 1 works on desktop and mobile.

---

## Phase 4: User Story 2 — The same everywhere: «All» and the shared link (Priority: P2)

**Goal**: «All» and the view-only page show the same states and counts.

**Independent Test**: two calendars with a past `planned` session each — «All» counts both in
Passed; a shared link shows a past session as «Passed» and a future one as «Planned».

### Tests for User Story 2

- [X] T010 [P] [US2] Add to tests/e2e/session-state.spec.ts, part «All»: two calendars, each with 1 session stored `planned` on 10 Dec, clock 16 Dec → «All» Passed 2, Planned 0, day 10 grey (spec US2 1). Run: passes already after T008 (both go through `toPack`); if not, fix in T008
- [X] T011 [P] [US2] Add to tests/e2e/session-state.spec.ts, part «shared» (all tests of this feature live in its own file; tests/e2e/shared-view.spec.ts keeps the checks of the earlier feature): `get_shared_pack` returns sessions stored `planned` on 10 Dec and on 20 Dec, clock 16 Dec → 10 Dec «Passed», 20 Dec «Planned», counters match (spec US2 2–3, SC-003); and the «page left open» case on the shared page. Run: the return case fails

### Implementation for User Story 2

- [X] T012 [US2] In src/App.tsx `SharedView`: the same return listeners as T009, `setPack((p) => p && withStatusesAt([p], new Date())[0])`. Run T011: passes

**Checkpoint**: both stories work.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T013 [P] Update specs/001-baseline-current-behaviour/spec.md (spec FR-010): Edge Case «Planned class whose date has passed» → describes the new rule and points to spec «Sessions pass automatically»; S8 rule «A class on a date before today is saved as passed…», FR-011 and the data table row «State … set once when scheduled» → the state follows date and time
- [X] T014 [P] Update docs/roadmap.md: item 4 «Session and friendly errors» → «Done» with PR https://github.com/marichrap-hue/stillgot/pull/5; item 12 → «In progress» with `specs/004-sessions-pass-automatically`
- [X] T015 [P] Update CLAUDE.md «Design decisions»: a session is «Passed» once over (end time, else start time, else end of day), by the device clock; and add spec 004 to the list of spec names
- [X] T016 Run all checks from quickstart.md: type check, lint, `npm test`, `npm run test:e2e` (desktop and mobile), build; the calendar still fits the screen (tests/e2e/layout.spec.ts)
- [X] T017 After the designer says so: commit, push, open the pull request into `main`
- [ ] T018 After merge, with the designer: `npm run deploy`; on the live site sessions planned on past dates count in Passed and their days are grey; SC-005 holds by design (no database change, nothing is added or deleted), so no count queries are needed; roadmap item 12 → «Done»

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 (T002–T004) → US1 → US2 → Polish.
- T002 before T003; T005–T007 before T008–T009; T010–T011 before T012.
- US2 needs T003 and T008 (shared `toPack`) and T009's pattern; otherwise independent of US1 tests.
- T013–T015 can run any time after T003; T016 after all code; T017–T018 only with the designer.

## Parallel Examples

- US1 tests: T005 first (it changes the shared test helper), then T006 and T007 (same file, separate parts).
- US2 tests: T010 and T011 together.
- Polish: T013, T014, T015 together.

## Implementation Strategy

- **MVP**: Phases 1–3 (US1). Already fixes the counters and days the designer sees in her own
  calendars.
- **Then**: US2 for «All» and the shared page (mostly free after T008), polish, release by deploy
  only — no database step.
