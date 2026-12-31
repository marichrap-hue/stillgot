---
description: "Tasks for New colours in two levels"
---

# Tasks: New colours in two levels

**Input**: Design documents from `specs/008-colour-roles/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [quickstart.md](quickstart.md)

**Tests**: Required — constitution principle IX. Vitest for values, names and contrast, Playwright on
desktop and mobile for the colours on the screen. Tests are written first and must fail before the change.

**Organization**: grouped by user story of the spec: US1 a calm, readable calendar (P1), US2 forms and
popups in the same colours (P1), US3 one name for one colour (P2).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1, US2, US3

---

## Phase 1: Setup

**Purpose**: feature branch and the picture «before»

- [ ] T001 After the designer says so: merge the documents of this feature — `specs/008-colour-roles/`, CLAUDE.md (spec name), docs/roadmap.md (item 25) — into `main` through a pull request, then create branch `008-colour-roles` from fresh `main`; confirm `git config user.email` is the personal one (see CLAUDE.md)
- [ ] T002 Before any change of code record position and size of every visible element, on desktop and mobile, with a temporary script outside the repo (mocked Supabase from tests/e2e/mock-supabase.ts, fixed clock): log in, sign up, «+ New» without and with calendars, a grey and a white calendar with passed and planned days, «All», the shared view, every popup, the dialog «Sessions don't divide evenly» (research R7)

---

## Phase 2: Foundational (blocks all stories)

**Purpose**: palette, roles and the two backgrounds exist; old names still work

- [ ] T003 Describe both levels in docs/design-system.md before the code (constitution II, FR-012): palette of FR-001, roles of FR-002 with their names in the code (research R2), the rule for the two backgrounds (research R3); replace old names in «Lines and corners», «Components» and «Rules»; Button, Day cell, Counter, Option and Scrim get their new look
- [ ] T004 In src/index.css add the palette as plain variables and the roles as theme variables (research R1, R2), and the utilities `on-light` and `on-grey` that set the background and the look of a passed day and of an inactive button (`--day-passed`, `--inactive`, `--inactive-text`, table in research R3); `body` takes the look of `on-light` and `text/primary`, so a button outside any curtain or popup has a look too. The old names stay until T017, except `text-muted`, which gets its new value at once. Comments without the word «class» (tests/unit/naming.test.ts). Run type check, `npm test`, build: pass

**Checkpoint**: roles can be used on screens.

---

## Phase 3: User Story 1 — A calm, readable calendar (Priority: P1) 🎯 MVP

**Goal**: passed and planned days and the lines between weeks are seen on both curtains.

**Independent Test**: open a grey and a white calendar with passed and planned sessions: days and lines
are visible on both.

### Tests for User Story 1

- [ ] T005 [US1] Create tests/e2e/colours.spec.ts, part «calendar», reading real colours from the screen: (a) a grey and a white curtain: background, passed day, planned day, line between weeks, weekday names (US1 1–4, FR-005, FR-006, SC-001); (b) «All» has the passed day of its own background (Edge Cases); (c) the shared view (US1 5); (d) counters: number and label of «Planned», the other two (US1 6, FR-007); (e) the pointer over an empty day changes its background on both curtains, desktop only (Edge Cases); (f) after switching curtains each keeps its own passed day. Run: fails
- [ ] T006 [P] [US1] In tests/e2e/session-state.spec.ts `isPassedLook` and `isPlannedLook` check real colours instead of old names: passed — text Gray 700, planned — background Gray 900; in tests/e2e/new-calendar-order-date.spec.ts find the Paid badge by its new name. Run: fail

### Implementation for User Story 1

- [ ] T007 [US1] In src/App.tsx replace old names by the table «Old name → role» in data-model.md: curtains and the shared view use `on-light` / `on-grey`, a passed day `--day-passed`; the counter «Planned» has `text/muted` on the number and `text/secondary` on the label; update the comment about the background in src/Curtains.tsx. Run T005, T006, tests/e2e/shared-view.spec.ts, tests/e2e/layout.spec.ts: pass

**Checkpoint**: User Story 1 works on desktop and mobile.

---

## Phase 4: User Story 2 — Forms and popups in the same colours (Priority: P1)

**Goal**: the same palette in every form and popup; hints and errors are easy to read.

**Independent Test**: go through log in, sign up, «+ New», every popup and the dialog: no old colour is
left, small text is readable.

### Tests for User Story 2

- [ ] T008 [US2] Add to tests/e2e/colours.spec.ts, part «forms and popups»: (a) every popup (day, Share, Profile, Calendar settings) and the dialog, opened from a grey calendar: White, border and text Gray 900, hint Gray 700; the scrim is Gray 900 at 25% (US2 1–2); (b) main button Gray 900 with White text and icon (US2 3); (c) inactive button: log in, new password and «+ New» without calendars while waiting — Gray 300 with White; sign up and «+ New» with calendars while waiting, «Apply» with an empty field, «Schedule session» with a wrong time inside a grey calendar — Gray 100 with Gray 700; no opacity (US2 4, FR-009); (d) error text and line on grey and in a popup Red 700 (US2 5); (e) delete button Red 700 with White, while waiting Gray 100 with Gray 700 (US2 6, FR-009). Run: fails
- [ ] T009 [P] [US2] In tests/e2e/calendar-settings.spec.ts replace the two checks of the old name `bg-ink` by the new one. Run: fails

### Implementation for User Story 2

- [ ] T010 [US2] In src/Auth.tsx: the curtains of log in and sign up and the page of the new password on `on-grey` / `on-light`; `Field`, `DateField`, `ErrorText` by the table in data-model.md; `SubmitButton` and `Button` with the inactive look from the nearest background, without opacity (research R5)
- [ ] T011 [P] [US2] In src/CheckNumbers.tsx: dialog on `on-light`, options and scrim by data-model.md; «No result» — `surface/grey` with `text/secondary`
- [ ] T012 [P] [US2] In src/Schedule.tsx and src/Share.tsx: popups on `on-light`, inactive buttons from the nearest background, hints and «Stop sharing» while waiting `text/secondary`, lines between rows `border/subtle`
- [ ] T013 [P] [US2] In src/Profile.tsx, src/CalendarSettings.tsx and src/MenuRow.tsx: popups on `on-light`, values and notes `text/secondary`, delete buttons `error` with the same inactive look
- [ ] T014 [P] [US2] In src/NewPack.tsx: lines of the form `border/strong`
- [ ] T015 [US2] Run T008, T009 and all of `npm run test:e2e`: pass

**Checkpoint**: User Stories 1 and 2 work on desktop and mobile.

---

## Phase 5: User Story 3 — One name for one colour (Priority: P2)

**Goal**: the same names and values in the code and in the document; old names are gone.

**Independent Test**: take any role from FR-002: same name, same colour in Figma, the document, the code.

- [ ] T016 [US3] Create tests/unit/colours.test.ts: (a) palette and roles in src/index.css equal FR-001 and FR-002 (US3 1); (b) the tables of docs/design-system.md equal src/index.css (SC-004); (c) no old name (`text-muted` is a role, not an old name), no palette name and no colour value of its own in src/*.tsx (FR-003, FR-004, SC-003); (d) `text-muted` only together with a size from 24px (FR-007); (e) contrast of the pairs in research R6 meets FR-008 and SC-002, White on Gray 300 is the only exception. Run: fails because of the old names in src/index.css
- [ ] T017 [US3] In src/index.css remove the old names and switch off Tailwind's own colours (`--color-*: initial`, research R1). Run T016, type check, build and all of `npm run test:e2e`: pass

**Checkpoint**: all stories work.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T018 [P] Update CLAUDE.md: design decisions (passed day by background, inactive button, screens use only roles), code map if needed; README.md only if its words about colours are no longer true; docs/roadmap.md: item 25 → «In progress» with `specs/008-colour-roles`
- [ ] T019 Record positions and sizes again with the script of T002 and compare: 0 differences (FR-010, SC-005)
- [ ] T020 Run all checks from quickstart.md: type check, lint, `npm test`, `npm run test:e2e` (desktop and mobile, FR-011), build; go through «By eye» on desktop and mobile size; send the designer pictures of the main screens
- [ ] T021 The designer looks at the pictures or the local site and confirms the colours, above all White on Gray 300 with «Wait…»; she compares the variables in Figma with FR-001 and FR-002 (SC-004)
- [ ] T022 After the designer says so: commit, push, open the pull request into `main`; the check from .github/workflows/checks.yml passes
- [ ] T023 After merge, when the designer says so: `npm run deploy`; the designer looks at the live site; docs/roadmap.md item 25 → «Done» with the pull request link

---

## Dependencies & Execution Order

- Phase 1 → T003 → T004 → US1 (T005, T006 → T007) → US2 (T008, T009 → T010–T014 → T015) → US3
  (T016 → T017) → Polish.
- T002 must be done before T004: after it there is no «before» to record.
- US2 needs only T004, but T005 and T008 share tests/e2e/colours.spec.ts, so they go one after another.
- US3 needs US1 and US2: the old names can go only when no screen uses them.
- T018 can run any time after T007; T019–T020 after all code; T021–T023 only with the designer.

## Parallel Examples

- US1: T006 alongside T005. US2: T009 alongside T008; T011–T014 together, each on its own files.

## Implementation Strategy

- **MVP**: Phases 1–3 (US1) give the new calendar, but the forms would still be in the old colours.
- **So** all three stories are released together, by deploy only — no database step.
