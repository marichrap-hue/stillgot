---
description: "Tasks for New calendar form opens empty"
---

# Tasks: New calendar form opens empty

**Input**: Design documents from `specs/006-empty-new-calendar-form/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [quickstart.md](quickstart.md)

**Tests**: Required — constitution principle IX. Playwright on desktop and mobile (research R5).
Tests of new behaviour are written first and must fail before the change. Tests that guard today's
behaviour (nothing is lost, nothing is seen disappearing) pass before and after it.

**Organization**: grouped by user story of the spec: US1 the next calendar starts from an empty form
(P1), US2 nothing typed is lost before the calendar exists (P1), US3 the clearing is not seen (P2).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1, US2, US3

---

## Phase 1: Setup

**Purpose**: feature branch

- [ ] T001 After the designer says so: merge the documents of this feature — `specs/006-empty-new-calendar-form/`, CLAUDE.md (spec name) and docs/roadmap.md (item 21) — into `main` through a pull request, then create branch `006-empty-new-calendar-form` from `main`; confirm `git config user.email` is the personal one (see CLAUDE.md)

---

## Phase 2: Foundational (blocks all stories)

**Purpose**: the test mock behaves like the real database

- [ ] T002 In tests/e2e/mock-supabase.ts: a POST to `/rest/v1/packs` adds a calendar with the sent name, total and payment date, no sessions and its own id to the list and returns that id, so the next load contains it; add an option for the profile's default currency, including «none chosen» (today always EUR). Run `npm run test:e2e`: all existing tests still pass

**Checkpoint**: in tests a created calendar opens, as in the product.

---

## Phase 3: User Story 1 — The next calendar starts from an empty form (Priority: P1) 🎯 MVP

**Goal**: after a calendar is created, «+ New» opens empty, with the profile's currency.

**Independent Test**: create a calendar with every field filled, open «+ New»: all fields are empty and
the currency is the profile's default.

### Tests for User Story 1

- [ ] T003 [US1] Create tests/e2e/new-calendar-empty.spec.ts, part «opens empty»: (a) create «Yoga» with price, amount, sessions and payment date → the calendar «Yoga» opens; open «+ New» → Name, Price per session, Amount, Sessions and Paid on are empty (US1 1, FR-001, FR-006); (b) default PLN, created in UAH → PLN; no default, created in UAH → EUR (US1 2–3, FR-002); (c) the first attempt fails with a server error, the second succeeds → the next form shows no error (US1 4, FR-003); (d) then create «English» with other numbers and no payment date → the second POST holds only its own values (US1 5); (e) delete the only calendar through Calendar settings → «+ New» opens by itself, empty (research R3); (f) «+ New» pressed again in the middle of the 500 ms switch → empty (US3 2, FR-005): press without waiting for the animation to end (Playwright's usual click waits for it) and check that the switch was still running at that moment. Run: tests fail

### Implementation for User Story 1

- [ ] T004 [US1] In src/App.tsx `Calendars`: `onCreated` also remembers that a calendar was created, in the same update that opens it (research R4); when «+ New» is the open curtain and a calendar was created, in the same render forget it and give `NewCurtainBody` a new `key` (research R1–R3; states Done → Fresh in data-model.md). src/NewPack.tsx and src/Curtains.tsx stay unchanged. Run T003: passes

**Checkpoint**: User Story 1 works on desktop and mobile.

---

## Phase 4: User Story 2 — Nothing typed is lost before the calendar exists (Priority: P1)

**Goal**: the form keeps everything until a calendar is really created.

**Independent Test**: fill in the form, open another calendar, return: the values are there; the same
after a failed check and a failed save.

- [ ] T005 [US2] Add to tests/e2e/new-calendar-empty.spec.ts, part «nothing is lost»: (a) all fields filled and UAH chosen → open another calendar → back: every field and the currency are as typed (US2 1); (b) a name that is already used → its error, every field as typed (US2 2); (c) saving fails with 500 → the friendly error above the button, every field as typed (US2 3, FR-004); (d) after creating «Yoga», type part of the next calendar, look into «Yoga» and return → the new values are there (the form is emptied once, not on every opening); (e) the save answers with a delay and meanwhile another calendar is opened → once created, the new calendar opens, and «+ New» is empty the next time (spec Edge Cases). Run: passes; if not, fix T004. US2 4 is covered by tests/e2e/sessions-divide.spec.ts

**Checkpoint**: clearing never costs the person anything.

---

## Phase 5: User Story 3 — The clearing is not seen (Priority: P2)

**Goal**: the closing form keeps its values; a quick return shows an empty form.

**Independent Test**: create a calendar and look at the closing «+ New» curtain: the values are still in
it; open it again right away: empty.

- [ ] T006 [US3] Add to tests/e2e/new-calendar-empty.spec.ts, part «not seen»: right after the new calendar opens, the form in the closing (inert) «+ New» curtain still holds the typed values, and still does when the switch has ended (US3 1, FR-005). US3 2 is checked in T003 (f). Run: passes; if not, fix T004

**Checkpoint**: all stories work.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T007 [P] Update specs/001-baseline-current-behaviour/spec.md (FR-009): S6 «New calendar form», state success «the form is not cleared» → the form is empty the next time it opens, with a link to this spec
- [ ] T008 [P] Update docs/roadmap.md: item 7 moves from the backlog to «In progress» with `specs/006-empty-new-calendar-form`
- [ ] T009 Run all checks from quickstart.md: type check, lint, `npm test`, `npm run test:e2e` (desktop and mobile), build; look at the curtain switch by eye on desktop and mobile size
- [ ] T010 After the designer says so: commit, push, open the pull request into `main`; the check from .github/workflows/checks.yml passes
- [ ] T011 After merge, when the designer says so: `npm run deploy`; on the live site create a test calendar, see that «+ New» opens empty, delete the test calendar; docs/roadmap.md item 7 → «Done» with the pull request link

---

## Dependencies & Execution Order

- Phase 1 → T002 → US1 (T003 → T004) → US2 (T005) → US3 (T006) → Polish.
- US2 and US3 check the same change (T004) from other sides and need no code of their own.
- T007 and T008 can run any time after T001; T009 after all code; T010–T011 only with the designer.

## Parallel Examples

- T007 and T008 together (different documents), also alongside T003–T006.
- T003, T005 and T006 share one file, so they go one after another.

## Implementation Strategy

- **MVP**: Phases 1–3 (US1) already give the empty form.
- **Then**: US2 and US3 prove that nothing is lost or seen disappearing. All three are released
  together, by deploy only — no database step.
