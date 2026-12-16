---
description: "Tasks for Rename and delete a calendar"
---

# Tasks: Rename and delete a calendar

**Input**: Design documents from `specs/005-rename-delete-calendar/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [quickstart.md](quickstart.md)

**Tests**: Required — constitution principle IX. Vitest for the name check and texts, Playwright
for screens (mocked Supabase, fixed clock from `tests/e2e/mock-supabase.ts`). Tests are written
first and must fail before the change they check. This feature's screen tests live in their own
file `tests/e2e/calendar-settings.spec.ts`.

**Organization**: grouped by user story of the spec: US1 rename (P1), US2 delete (P1). Both need the
popover from Phase 2.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1, US2

---

## Phase 1: Setup

- [X] T001 Create branch `005-rename-delete-calendar` from `main` after the spec documents of this feature are merged into `main`; confirm `git config user.email` is the personal one (see CLAUDE.md)

---

## Phase 2: Foundational (blocks both stories)

**Purpose**: texts, the shared row list and the empty popover behind the cog

- [X] T002 [P] Extend tests/unit/locales.test.ts (research R6): besides spec «Session and friendly errors», read the «New texts» table of specs/005-rename-delete-calendar/spec.md (columns Key · English · Ukrainian · German) and map it to keys `calendarSettings.title`, `.close`, `.rename`, `.name`, `.saveName`, `.nameSaved`, `.delete`, `.deleteWarning`, `.deleteForGood`, `.cancel`, `.wait`; «exactly the keys» = keys of both specs; every key equals its spec text word for word in en, uk and de. Run: fails (keys missing)
- [X] T003 Add the 11 `calendarSettings.*` texts to src/locales/en.json, src/locales/uk.json, src/locales/de.json exactly as in the spec table. Run T002: passes
- [X] T004 [P] Move `MenuRow` (and the grey note `Done`) from src/Profile.tsx to a new src/MenuRow.tsx and import it back in src/Profile.tsx; Profile looks and works the same (existing screen tests for Profile pass)
- [X] T005 Write tests/e2e/calendar-settings.spec.ts, part «popover»: with one calendar, the cog `Calendar settings` opens a popover titled «Calendar settings» with rows «Rename» and «Delete calendar»; only one row open at a time; Esc, the Close icon and a click outside close it; in «All» (two calendars) there is no cog; the shared page has no cog; no «Coming soon» anywhere (spec FR-001, FR-002, Clarifications). Run: fails
- [X] T006 Create src/CalendarSettings.tsx: the cog button (`aria-label` «Calendar settings») and the popover shell like Share/Profile (title + Close icon labelled `calendarSettings.close`, Esc, click outside, `inert` when closed) with the two `MenuRow`s, empty bodies for now. In src/App.tsx `MonthCalendar` render it only for a single calendar (`sharePack`), never in «All» or read-only; remove `ComingSoon` (research R5). Run T005: passes

**Checkpoint**: the popover opens and closes; both rows are there.

---

## Phase 3: User Story 1 — Rename a calendar (Priority: P1) 🎯 MVP

**Goal**: change the name, keep everything else.

**Independent Test**: rename «Yoga» → «Yoga with Anna»: heading and strip change, sessions and
counters stay, the request changes only the name.

### Tests for User Story 1

- [X] T007 [P] [US1] Write tests/unit/calendar-name.test.ts for `checkCalendarName(name, otherNames)` (research R3, data-model.md `Calendar.name`): «  Yoga  » → «Yoga»; «   » → E8; another calendar's name in other case → E9; the calendar's own name (not in `otherNames`) with new case → ok. Run: fails
- [X] T008 [P] [US1] Add to tests/e2e/calendar-settings.spec.ts, part «rename» (spec US1 1–8): field shows the current name; «Save name» sends a PATCH to `/rest/v1/packs` whose body is only `{"name":"Yoga with Anna"}` (data-model.md `Calendar.name`; `Calendar.share_token` and the rest unchanged); after the reload (mocked list updated in the test) heading and strip show the new name, counters unchanged, «Name saved.» shown; «   » → E8 under Name, no request; «english» with a calendar «English» → E9, no request; «yoga» → «Yoga» is saved; PATCH 500 → «Something went wrong. Try again.» above «Save name», field not red; with two calendars, after the rename «All» shows the new name on that calendar's sessions; a shared page whose `get_shared_pack` returns the renamed calendar shows the new name (spec US1 3–4, FR-005). Run: fails

### Implementation for User Story 1

- [X] T009 [US1] In src/validateNewPack.ts export `checkCalendarName(name, otherNames)` (trim; E8 `errors.calendarNameMissing`; E9 `errors.calendarNameTaken`, case-insensitive) and use it inside `validateNewPack` (existing tests/unit/new-pack-validation.test.ts must still pass). Run T007: passes
- [X] T010 [US1] In src/data.ts add `renamePack(id, name)` — update only `name` of that row (data-model.md `Calendar.name`)
- [X] T011 [US1] In src/CalendarSettings.tsx fill the Rename row: Field «Name» (current name), black Button «Save name» / «Wait…», E8/E9 under the field, server error via `friendlyError` above the button, «Name saved.» note; on success call `onChanged()` so calendars reload. Pass the names of the other calendars from src/App.tsx. Run T008: passes

**Checkpoint**: rename works on desktop and mobile.

---

## Phase 4: User Story 2 — Delete a calendar (Priority: P1)

**Goal**: two-step delete of a calendar with its sessions and share link.

**Independent Test**: with two calendars, delete one: it disappears, «All» disappears, the other is
open and unchanged.

### Tests for User Story 2

- [X] T012 [P] [US2] Add to tests/e2e/calendar-settings.spec.ts, part «delete» (spec US2 1–8): the row shows the warning and «Delete calendar»; no DELETE request until «Delete for good»; «Cancel» goes back to the warning; closing the popover deletes nothing; «Delete for good» sends DELETE to `/rest/v1/packs?id=eq.<id>` (data-model.md `Calendar` row; sessions go by cascade, `Calendar.share_token` with the row); after the reload (mocked list updated) the curtain is gone, with one calendar left «All» is gone and that calendar is open, with none left «+ New» is open; DELETE 500 → «Something went wrong. Try again.» above the buttons, calendar still there. Run: fails

### Implementation for User Story 2

- [X] T013 [US2] In src/data.ts add `deletePack(id)` — delete that row (data-model.md: sessions removed by `on delete cascade`, share link with the row)
- [X] T014 [US2] In src/CalendarSettings.tsx fill the Delete row like «Delete account» in src/Profile.tsx: warning `calendarSettings.deleteWarning`, black Button «Delete calendar» (design-system Button), then red «Delete for good» / «Wait…» and text action «Cancel»; error above the buttons; on success close the popover and call `onChanged()` (research R4). Run T012: passes

- [X] T015 [US2] In src/Profile.tsx make the first step of «Delete account» the same black Button instead of the underlined text action (spec FR-014); text and behaviour unchanged; add to tests/e2e/calendar-settings.spec.ts, part «delete», a check that both first-step deletes are buttons of the same look; existing Profile tests pass

**Checkpoint**: both stories work.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T016 [P] Add to tests/e2e/calendar-settings.spec.ts, part «phone»: on the mobile project the popover is inside the screen width and the calendar page has no scroll with the popover open (constitution IV, SC-006); keyboard: Tab reaches the cog, rows, field and buttons (constitution V)
- [X] T017 [P] Update specs/001-baseline-current-behaviour/spec.md (spec FR-013): FR-008, the «Non-working controls» note about the cog, User Story 5 scenario 4 («All» has no cog now) and the icon-labels table, pointing to spec «Rename and delete a calendar»
- [X] T018 [P] Update docs/design-system.md: popovers list gets «Calendar settings»; Tooltip «Coming soon» marked «not used at the moment» (research R5)
- [X] T019 [P] docs/roadmap.md: item 14 split already on 2026-12-16 (14 required — in progress; 20 extended — backlog), nothing more until release; CLAUDE.md code map: `src/CalendarSettings.tsx`, `src/MenuRow.tsx`, spec name `005` = «Rename and delete a calendar»
- [X] T020 Run all checks from quickstart.md: type check, lint, `npm test`, `npm run test:e2e` (desktop and mobile), build. Note: «only own calendars» (spec FR-009) is guaranteed by the database rule «packs: own rows» (research R2) and cannot be shown with the mocked server; it is not re-tested here
- [ ] T021 After the designer says so: commit, push, open the pull request into `main`
- [ ] T022 After merge, with the designer: `npm run deploy`; on the live site rename a calendar and back; create a test calendar, share it, delete it, open its link → «This link no longer works.»; roadmap item 14 «Calendar settings, required» → «Done»

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 and US2 → Polish.
- T002 before T003; T005 before T006; T004 before T006 (the popover uses `MenuRow`).
- US1: T007, T008 before T009–T011. US2: T012 before T013–T015.
- US1 and US2 both edit src/CalendarSettings.tsx and src/data.ts, so do them one after the other
  (US1 first); their tests can be written together.
- T016–T019 after Phase 2; T020 after all code; T021–T022 only with the designer.

## Parallel Examples

- Phase 2: T002 and T004 together, then T005.
- Tests: T007, T008 and T012 together (T008 and T012 are separate parts of one file).
- Polish: T016, T017, T018, T019 together.

## Implementation Strategy

- **MVP**: Phases 1–3 (popover + Rename) — safe and already useful.
- **Then**: US2 Delete, polish, release by deploy only — no database step.
