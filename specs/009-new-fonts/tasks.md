---
description: "Tasks for New fonts"
---

# Tasks: New fonts

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md),
[quickstart.md](quickstart.md)

**Tests**: required, constitution principle IX.

## Phase 1: Setup

- [X] T001 Add `@fontsource/fixel-display` and `@fontsource/kibernetyk-mono` to package.json (research R1)

## Phase 2: Foundational (blocks all stories)

- [X] T002 Describe the fonts and the seven styles in docs/design-system.md, section «Type», and name them in «Components» (constitution II, FR-010)
- [X] T003 In src/main.tsx load both fonts, weight 400; in src/index.css set the font variables and the seven styles (research R3); remove Google Fonts from index.html (FR-001, FR-002, FR-008)

## Phase 3: User Story 1 — A calendar with its own character (P1) 🎯 MVP

- [X] T004 [US1] Create tests/e2e/fonts.spec.ts, part «calendar»: fonts and sizes of the name, counters, badge, month, days, curtain, «All», shared view; the page does not scroll
- [X] T005 [US1] Replace old sizes by styles in src/App.tsx and src/Curtains.tsx by the table in data-model.md

## Phase 4: User Story 2 — Long names fit on the phone (P1)

- [X] T006 [US2] Add part «long names» to tests/e2e/fonts.spec.ts: size 40 and 96, words up to 11 letters in one line, no letter outside the screen (FR-003, FR-004, SC-002)
- [X] T007 [US2] Titles in src/App.tsx and src/Auth.tsx are never wider than the line and break a longer word (research R4)

## Phase 5: User Story 3 — Forms and popups in the same fonts (P2)

- [X] T008 [US3] Add part «forms and popups» to tests/e2e/fonts.spec.ts: inputs 18 and 16, buttons 14 and of one height, gap 24 in the day popup (FR-012, FR-013, FR-015)
- [X] T009 [US3] In src/Auth.tsx styles, `SelectField`, `INPUT`; use them in src/NewPack.tsx, src/Profile.tsx, src/Schedule.tsx, src/Share.tsx (research R5)
- [X] T010 [US3] Styles in src/CheckNumbers.tsx, src/CalendarSettings.tsx, src/MenuRow.tsx; gap 24 in src/Schedule.tsx

## Phase 6: User Story 4 — One description of the fonts (P3)

- [X] T011 [US4] Create tests/unit/type.test.ts: code = document = FR-014; no old size, no Inter, no Google Fonts; adapt tests/unit/colours.test.ts and e2e tests that looked for old sizes
- [X] T012 [US4] Switch off Tailwind's own sizes in src/index.css

## Phase 7: Polish

- [X] T013 Update CLAUDE.md (font, design decisions) and docs/roadmap.md
- [ ] T014 Run quickstart.md; check letters of three languages, overlaps and cut-off text on every screen, desktop and mobile (FR-006, FR-007, SC-003)
- [ ] T015 The designer looks at the local site and confirms; she runs the Figma plugin and compares the styles (SC-004)
- [ ] T016 After she says so: commit, push, pull request into `main`, the check passes, merge
- [ ] T017 After she says so: `npm run deploy`; she looks at the live site

## Dependencies

T001 → T002 → T003 → US1 → US2 → US3 → T011 → T012 → Polish. T012 only when no screen uses an old size.
All stories are released together.
