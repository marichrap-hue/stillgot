---
description: "Tasks for Order and date in the new calendar form"
---

# Tasks: Order and date in the new calendar form

**Input**: Design documents from `specs/007-form-order-and-date/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [quickstart.md](quickstart.md)

**Tests**: Required — constitution principle IX. Vitest for the order of checks and the day, Playwright
on desktop and mobile for the screens. Tests of new behaviour are written first and must fail before the
change.

**Organization**: grouped by user story of the spec: US1 fields in the order people think (P1), US2 the
payment date is already there (P1), US3 the dialog follows the form (P2).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1, US2, US3

---

## Phase 1: Setup

**Purpose**: feature branch

- [X] T001 After the designer says so: merge the documents of this feature — `specs/007-form-order-and-date/`, CLAUDE.md (spec name), docs/roadmap.md (items 7, 22 and 23) and the finished specs/006-empty-new-calendar-form/tasks.md — into `main` through a pull request, then create branch `007-form-order-and-date` from fresh `main`; confirm `git config user.email` is the personal one (see CLAUDE.md)

---

## Phase 2: Foundational (blocks US1 and US3)

**Purpose**: one shared order

- [X] T002 In src/validateNewPack.ts add and export `NUMBER_FIELDS` with the order from data-model.md «Order of the number fields» and the type `NumberField` made from it; src/packNumbers.ts, src/NewPack.tsx and src/CheckNumbers.tsx take the type from there. The internal `FIELDS` of src/packNumbers.ts and its calculation stay untouched (research R1, R2). Run type check and `npm test`: everything passes, nothing on the screen changes

**Checkpoint**: the order exists in one place.

---

## Phase 3: User Story 1 — Fields in the order people think (Priority: P1) 🎯 MVP

**Goal**: Name; Price and Sessions; Amount and Currency; Paid on; errors follow the same order.

**Independent Test**: open «+ New»: fields stand and are reached by Tab in the new order; price and
sessions give the amount.

### Tests for User Story 1

- [X] T003 [P] [US1] In tests/unit/new-pack-validation.test.ts change the order test to name → price → sessions → amount, and the field of the sessions error from `total` to `sessions` (FR-003). Run: fails
- [X] T004 [P] [US1] Create tests/e2e/new-calendar-order-date.spec.ts, part «order»: (a) by position on the screen: Price and Sessions share a row, Price on the left; Amount and Currency share the row below, Amount on the left; Paid on below them; nothing goes beyond the screen (US1 1, FR-001, FR-010); (b) Tab from Name goes Price → Sessions → Amount → Currency → Paid on → «Create calendar» (US1 2, FR-002; the date field takes several Tab stops); (c) 75 and 10 → Amount 750 (US1 3); (d) Sessions and Amount empty → «Create calendar» puts the focus, with the browser's hint, on Sessions (US1 4, research R5); (e) Sessions and Amount 0 → one error, under Sessions; it fits the screen (US1 5). Run: (a), (b), (d), (e) fail

### Implementation for User Story 1

- [X] T005 [US1] In src/validateNewPack.ts run the number checks by going through `NUMBER_FIELDS`; call the sessions field `sessions` in the input and in the error, and use the new name in src/NewPack.tsx (the call and the error under Sessions). Same rules and texts. Run T003 and type check: pass
- [X] T006 [US1] In src/NewPack.tsx draw the three number fields from `NUMBER_FIELDS`, followed by Currency, in a grid of two columns, the right one as wide as Sessions and Currency are today (research R3). The order in which «Create calendar» leaves the fields stays amount → price → sessions (research R2). Run T004 and tests/e2e/sessions-divide.spec.ts: pass

**Checkpoint**: User Story 1 works on desktop and mobile.

---

## Phase 4: User Story 2 — The payment date is already there (Priority: P1)

**Goal**: Paid on holds today; the person's date or an empty field is never replaced.

**Independent Test**: create one calendar as it is, one with another date, one with the date cleared:
today, the chosen date, no date.

- [X] T007 [US2] Before release the designer tries the cross and the calendar icon in Safari on Mac (research R6)

### Tests for User Story 2

- [X] T008 [P] [US2] In tests/unit/session-state.test.ts add tests of `localDay`: the local day as YYYY-MM-DD with leading zeros; 00:30 local time gives that day, not the one before (FR-005, research R4). Run: fails
- [X] T009 [US2] Add to tests/e2e/new-calendar-order-date.spec.ts, part «date», with the clock fixed by `setClock`: (a) Paid on shows the day; untouched, it is sent as `paid_on` and the badge shows it (US2 1–2); in the time zone Europe/Kyiv at 00:30 it is the local day; (b) another date → sent and shown in the badge (US2 3); (c) cleared → `paid_on: null`, the badge has only the number (US2 4, FR-006); (d) changed, and separately cleared → look into another calendar and back → as left (US2 5, FR-007); (e) the clock moves to the next day → an untouched date follows after reopening the form, and separately after returning to the tab; changed and cleared dates do not (Edge Cases, FR-007); (f) a failed save keeps the date; (g) the clock passes midnight while the form stays in front, «Create calendar» → the date sent is the one on the screen (research R4). Run: (a), (e) fail
- [X] T010 [US2] In tests/e2e/new-calendar-empty.spec.ts the next form holds today's date instead of an empty one, and «English», created without touching the date, is sent with it (US2 6, FR-008); fix the clock with `setClock`. Run: fails

### Implementation for User Story 2

- [X] T011 [P] [US2] In src/sessionState.ts add `localDay(now)`: the day by the device's clock, from local year, month and day. Run T008: passes
- [X] T012 [US2] In src/App.tsx `Calendars` keep «today» (`localDay`) and renew it when a curtain is opened, on return to the tab and after a calendar is changed or deleted; pass it to the form (research R4)
- [X] T013 [US2] In src/NewPack.tsx keep the payment date as «not touched» or the person's value, by the table «Life of the payment date in the form» in data-model.md; «not touched» is shown as the «today» passed from src/App.tsx, and exactly the date on the screen is saved to `packs.paid_on` (data-model.md, `packs.paid_on`) (research R4). Update the comment above the date. Run T009, T010: pass
- [X] T021 [US2] Describe «Date field» in docs/design-system.md; add the names of its icons to src/locales/{en,uk,de}.json and tests/unit/locales.test.ts (FR-013)
- [X] T022 [US2] Tests in tests/e2e/new-calendar-order-date.spec.ts: the cross clears the date and disappears, by mouse and keyboard; an empty field shows only the calendar; the calendar icon opens the picker (FR-012). Then `DateField` in src/Auth.tsx, used by src/NewPack.tsx. Run: pass

**Checkpoint**: User Stories 1 and 2 work on desktop and mobile.

---

## Phase 5: User Story 3 — The dialog follows the form (Priority: P2)

**Goal**: the dialog shows the numbers in the order of the form.

**Independent Test**: price 80, amount 750 → the dialog shows Price per session, Sessions, Amount.

- [X] T014 [US3] In tests/e2e/sessions-divide.spec.ts change the order of the dialog to price → sessions → amount (`INPUTS`, the labels, the comments); add: the order of the number fields in the dialog equals the order read from the form itself; Tab goes through them in this order, the focus starts on the first (US3 1–2, FR-004). Run: fails
- [X] T015 [US3] In src/CheckNumbers.tsx draw the fields from `NUMBER_FIELDS` and give the first focus to its first item. Run T014: passes

**Checkpoint**: all stories work.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T016 [P] Update earlier specs (FR-011): specs/001-baseline-current-behaviour/spec.md S6 (order of the fields, order of the checks, payment date), specs/002-new-calendar-calculation/spec.md FR-008 (order in the dialog) and the example of the dialog in the user story (inputs Price per session, Amount, Sessions), specs/006-empty-new-calendar-form/spec.md FR-001 and US1 scenario 1 (Paid on holds today), each with a link to this spec
- [X] T017 [P] Update CLAUDE.md: code map (`NUMBER_FIELDS`, `localDay`), design decisions (order of the fields shared with the dialog, today's date); docs/roadmap.md: item 22 → «In progress» with `specs/007-form-order-and-date`
- [X] T018 Run all checks from quickstart.md: type check, lint, `npm test`, `npm run test:e2e` (desktop and mobile), build; look at the form and the dialog by eye on desktop and mobile size; tests/unit/pack-numbers.test.ts has no changes (FR-009)
- [X] T019 After the designer says so: commit, push, open the pull request into `main`; the check from .github/workflows/checks.yml passes
- [X] T020 After merge, when the designer says so: `npm run deploy`; the designer looks at the form on the live site; docs/roadmap.md item 22 → «Done» with the pull request link

---

## Dependencies & Execution Order

- Phase 1 → T002 → US1 (T003, T004 → T005 → T006) → US2 (T008–T010 → T011 → T012 → T013 → T021 → T022; T007 before release) → US3
  (T014 → T015) → Polish.
- US3 needs only T002; US2 needs no code of US1, but both change src/NewPack.tsx, so they go one after
  another.
- T007 can stop the release, not the code of US1 and US3.
- T016 and T017 can run any time after T001; T018 after all code; T019–T020 only with the designer.

## Parallel Examples

- US1: T003 and T004. US2: T008 alongside T009; T011 on its own file. US3 (T014, T015) alongside US2.
- T016 and T017 together.

## Implementation Strategy

- **MVP**: Phases 1–3 (US1) already give the new order in the form.
- **Then**: US2 and US3. All three are released together, by deploy only — no database step.

## Phase 7: Convergence

- [X] T023 Hide the browser's own calendar icon of Paid on in Firefox too, so that only our cross and calendar icon are seen there: src/Auth.tsx hides it only through `::-webkit-calendar-picker-indicator`, which Firefox does not support; look at the field in a real Firefox before and after per FR-012 (partial)
