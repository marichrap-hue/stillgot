---
description: "Tasks for Session and friendly errors"
---

# Tasks: Session and friendly errors

**Input**: Design documents from `specs/003-session-and-friendly-errors/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Required — spec FR-014 and constitution principle IX. Vitest for logic, Playwright for
screens (research R6). Tests are written first and must fail before the change they check.

**Organization**: grouped by user story of the spec: US1 «session» word (P1), US2 friendly errors
(P1), US3 Ukrainian and German texts (P2).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1, US2, US3

---

## Phase 1: Setup

**Purpose**: feature branch and the first test tools of the project

- [X] T001 Create branch `003-session-and-friendly-errors` from `main` (the spec documents of this feature must already be merged into `main`); confirm `git config user.email` is the personal one (see CLAUDE.md)
- [X] T002 Add Vitest and Playwright as dev dependencies and scripts `test` (`vitest run`) and `test:e2e` (`playwright test`) in package.json; install the Chromium browser for Playwright
- [X] T003 [P] Create vitest.config.ts: tests in `tests/unit/**/*.test.ts`, environment `node`
- [X] T004 [P] Create playwright.config.ts: tests in `tests/e2e/`, starts `npm run dev` on http://localhost:3100, two projects — desktop (1280×800) and mobile (375×812)
- [X] T005 Create tests/e2e/mock-supabase.ts: a fake signed-in session in `localStorage` and answers for every `/auth/v1/*` and `/rest/v1/*` call via `page.route`; playwright.config.ts starts its own dev server on port 3101 with a made-up Supabase address, so no test can reach the real Supabase (research R6)

---

## Phase 2: Foundational (blocks all stories)

**Purpose**: the translation helper every changed text goes through

- [X] T006 Create src/locales/en.json with all keys of contracts/texts.md and the English values from spec FR-002 and FR-004, word for word
- [X] T007 Create src/i18n.ts: `t(key)` reading `en.json`; key type derived from `en.json`, so an unknown key fails the type check (research R1); no language switch (spec FR-011)
- [X] T008 [P] Unit test tests/unit/locales.test.ts: every value of `en.json` equals the spec text word for word (contracts/texts.md rule 3) and no value contains «class» or «lesson» in any case (rule 2)

**Checkpoint**: `npm test` passes; `t('errors.generic')` returns «Something went wrong. Try again.»

---

## Phase 3: User Story 1 — One neutral word: «session» (P1) 🎯 MVP

**Goal**: «session» everywhere — interface, code, database, docs (spec FR-001, FR-002, FR-009,
FR-012, FR-013)

**Independent Test**: no «class» / «lesson» as the name of the paid unit anywhere a person sees or
hears it, nor in the code or database; existing calendars and share links still work

### Tests for User Story 1 (write first, must fail)

- [X] T009 [P] [US1] Unit test tests/unit/naming.test.ts: scan `src/**` for `lesson(s)` / `class(es)` / `Lesson` / `Class` used as a name of the paid unit, excluding `className`, `class X extends` and the word «classes» in comments about Tailwind (research R5)
- [X] T010 [P] [US1] E2E test tests/e2e/session-word.spec.ts (signed in, mocked): «+ New» shows «Price per session» and «Sessions»; day popover shows «Schedule session»; Cancel shows «Cancel session?»; a calendar with all sessions placed shows «All paid sessions are scheduled.»; the pencil icon has the label «Edit session»; Profile → Delete account shows the new warning; no visible text contains «class» (spec US1 scenarios 1–6)
- [X] T011 [P] [US1] E2E test tests/e2e/shared-view.spec.ts: the shared page reads the list from the key `sessions` of `get_shared_pack` (contracts/get-shared-pack.md) and shows passed and planned days

### Implementation for User Story 1

- [X] T012 [US1] ~~Run a read-only query for the real constraint and index names~~ Not needed: the migration renames every `lessons…` constraint and index it finds (supabase/migrations/20261216180000_rename_lessons_to_sessions.sql); the old-names query after release (T044) confirms none is left
- [X] T013 [US1] Write supabase/migrations/<YYYYMMDDHHMMSS>_rename_lessons_to_sessions.sql in one transaction: rename table `public.lessons` → `public.sessions`, and every renamed object in data-model.md «Renamed objects» (indexes, `sessions_time_order` for data-model.md `Session.end_time`, keys for `Session.id`, `Session.user_id`, `Session.pack_id`, policy for `Session.user_id`); keep data-model.md `Session.status` check as is; data-model.md `Session.date` (required), `Session.start_time` (optional) and `Session.created_at` (set by the database) stay unchanged; replace `public.get_shared_pack` so it reads `public.sessions` and returns the key `sessions` (contracts/get-shared-pack.md), keeping its grants
- [X] T014 [US1] Rename in src/data.ts per data-model.md «In the app»: `SessionStatus` (data-model.md `Session.status`), `Session`, `Pack.sessions`, `countSessions`, `scheduleSessions`, `updateSessionTime`, `cancelSession`; table `sessions` in every query and the nested select; row key `sessions` in `PackRow`; comments
- [X] T015 [US1] Follow the renames in src/App.tsx (counters, grid, «All», shared view) and replace the pencil label with `t('grid.editSession')`
- [X] T016 [US1] Follow the renames in src/Schedule.tsx (`ExistingClass` → `ExistingSession`, props, comments); texts `t('schedule.scheduleSession')`, `t('schedule.cancelSessionQuestion')`, `t('schedule.allScheduled')`
- [X] T017 [P] [US1] src/NewPack.tsx: labels `t('newCalendar.pricePerSession')` and `t('newCalendar.sessions')`
- [X] T018 [P] [US1] src/Profile.tsx: delete warning `t('profile.deleteWarning')`
- [X] T019 [P] [US1] Update comments mentioning «Schedule class» in src/Share.tsx
- [X] T020 [P] [US1] Replace «class» with «session» in all texts of specs/002-new-calendar-calculation/spec.md and its checklist; words only, no rule changes (spec FR-009)

**Checkpoint**: T009–T011 pass; `npx tsc --noEmit -p tsconfig.app.json` passes

---

## Phase 4: User Story 2 — Friendly errors (P1)

**Goal**: new error texts in the same places; one generic text for every server or connection
error; technical text only in the console (spec FR-003 – FR-007)

**Independent Test**: trigger each error of spec FR-004 and compare text and place

### Tests for User Story 2 (write first, must fail)

- [X] T021 [P] [US2] Unit test tests/unit/errors.test.ts: `friendlyError` returns the generic text for an `Error`, a string and an unknown object, and calls `console.error` with the original (spec FR-006)
- [X] T022 [P] [US2] Unit test tests/unit/auth-errors.test.ts: `toFormError` — «Invalid login credentials» → E1 on both fields; «Email not confirmed» → E2 on email; «User already registered» → E3 on email; password < 8 → E4 on password; any other message, including ones containing «email» or «password» → generic on `form`, no field red (spec FR-003)
- [X] T023 [P] [US2] Unit test tests/unit/new-pack-validation.test.ts: `validateNewPack` returns, in today's order, E8 (empty name), E9 (same name any case), E10 (price empty or ≤ 0), E11 (amount empty or ≤ 0), E12 (sessions empty, not whole, < 1; also 750 / 75 / 700 → 9.33)
- [X] T024 [P] [US2] E2E test tests/e2e/errors.spec.ts (mocked): Log in E1, E2; Sign up E3, E4; unknown auth error with «email» → generic above the button, Email not red; New calendar E10 and E12 under their fields; Schedule E14 under From / To with the button disabled; Schedule with a 500 answer → generic above the button; Profile E18 under New email; Profile change email with a 500 answer → generic above «Change email», field not red (E19); the hint «At least 8 characters» under Password on Sign up stays unchanged (spec FR-007); `?view=not-a-link` → generic top left; load failure → generic top left

### Implementation for User Story 2

- [X] T025 [US2] Create src/errors.ts: `friendlyError(err)` — `console.error(err)`, return `t('errors.generic')` (research R3)
- [X] T026 [US2] src/Auth.tsx: E1–E4 through `t('errors.…')`; in `toFormError` every unknown error → `{ field: 'form', message: friendlyError(err) }` (removes the «email» / «password» branches, spec FR-003); export `toFormError` for the unit test
- [X] T027 [US2] src/NewPack.tsx: move the checks of `submit` into an exported pure function `validateNewPack(input, existingNames)` returning `{ field, key } | null`; messages E8–E12 through `t`; save failure → `friendlyError`
- [X] T028 [P] [US2] src/Schedule.tsx: both `timeError` texts → `t('errors.timeBackwards')`; both catch blocks → `friendlyError`
- [X] T029 [P] [US2] src/Profile.tsx: E18 → `t('errors.sameEmail')` and E4 → `t('errors.passwordTooShort')`, both under their field as today; the four `setError(error.message)` → `friendlyError(error)`; in the email and password forms a server error (E19) shows above «Change email» / «Save password» and leaves the field not red, while E18 / E4 stay under the field (spec FR-003)
- [X] T030 [P] [US2] src/Share.tsx: catch → `friendlyError`
- [X] T031 [US2] src/App.tsx: calendars load error and shared page error → `friendlyError` (E22, E23)
- [X] T032 [US2] Check that no `e.message` / `error.message` reaches the screen anywhere in src/ (spec FR-005)

**Checkpoint**: T021–T024 pass

---

## Phase 5: User Story 3 — Ukrainian and German texts (P2)

**Goal**: every changed text exists in three languages, exactly as approved (spec FR-008, FR-010)

**Independent Test**: the three files have the same keys and match the spec tables

- [X] T033 [P] [US3] Extend tests/unit/locales.test.ts: `uk.json` and `de.json` have exactly the keys of `en.json`, no empty value, and each value equals the Ukrainian / German column of spec FR-002 and FR-004 word for word (contracts/texts.md rules 1–3)
- [X] T034 [P] [US3] Create src/locales/uk.json from the Ukrainian column of spec FR-002 and FR-004
- [X] T035 [P] [US3] Create src/locales/de.json from the German column of spec FR-002 and FR-004 (informal «du», spec FR-010)

**Checkpoint**: `npm test` passes

---

## Phase 6: Polish and release

- [X] T036 [P] Update README.md: «class» → «session» in the description and feature list, table `sessions`, how to run the tests
- [X] T037 [P] Update CLAUDE.md: table `sessions`, code map wording, remove «the code still says class until backlog item 4 is done», add `npm test` / `npm run test:e2e` to Commands, remove «No tests yet» from Stack
- [X] T038 [P] Update docs/design-system.md: popover «Schedule session»
- [X] T039 tests/e2e/layout.spec.ts on the desktop and mobile projects of Playwright: the calendar still fits without scroll and the long texts (E12, E14) wrap inside the screen (constitution IV)
- [X] T040 Run type check, lint, `npm test`, `npm run test:e2e`, `npm run build`; all pass
- [X] T041 ~~Walk through quickstart.md «Walk-through by eye» on `npm run dev`~~ Replaced: before the database change the local site cannot read the renamed table, so the screen tests (mocked server, desktop and mobile) cover the walk-through; the live site is checked by eye in T044
- [ ] T042 Update docs/roadmap.md: item 4 moves to «In progress», then to «Done» with the pull request link once merged
- [X] T043 After the designer says so: commit, push, open the pull request into `main`
- [ ] T044 After merge, with the designer: quickstart.md «Release» — count, run the migration in Supabase, `npm run deploy` straight after, count again (numbers equal, SC-007), run the old-names query (no rows, SC-006), open one existing share link

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (1)** → **Foundational (2)** → user stories → **Polish (6)**
- T013 and T014 together: the code reads `sessions` only after the migration exists; locally the
  e2e tests are mocked, so they do not need the real database changed

### User Story Dependencies

- **US1** after Phase 2. Independent of US2 and US3.
- **US2** after Phase 2. Touches the same files as US1 (`NewPack.tsx`, `Schedule.tsx`, `Profile.tsx`,
  `App.tsx`), so do it after US1 to avoid editing the same lines twice.
- **US3** after Phase 2 (needs `en.json` keys). Independent of US1 and US2.

### Within Each Story

- Tests first, failing; then implementation; story checkpoint before the next story.

## Parallel Example

```text
Phase 1: T003 and T004 together.
US1 tests: T009, T010, T011 together; then T017, T018, T019, T020 together.
US2 tests: T021, T022, T023, T024 together; then T028, T029, T030 together.
US3: T033, T034, T035 together — or the whole of US3 alongside US1.
Polish: T036, T037, T038 together.
```

## Implementation Strategy

1. **MVP = Setup + Foundational + US1**: the word «session» everywhere and the database renamed.
   This alone closes the visible half of backlog item 4.
2. **+ US2**: friendly errors.
3. **+ US3**: Ukrainian and German files ready for backlog item 5.
4. One pull request for the whole feature (it is small); release once, following T044.
