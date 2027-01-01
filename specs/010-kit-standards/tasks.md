# Tasks: Kit by the standards

**Input**: [spec.md](spec.md), [plan.md](plan.md). Tests are required (constitution IX).

## Phase 1: User Story 1 — All popups follow one rule (P1) 🎯 MVP

- [X] T001 [US1] Create tests/e2e/popups.spec.ts: measured padding, header and gaps of four popups and the dialog; they fit the phone
- [X] T002 [US1] Create src/Popup.tsx with `PopupHeader`; use it in src/Schedule.tsx, src/Share.tsx, src/Profile.tsx, src/CalendarSettings.tsx, src/CheckNumbers.tsx (FR-002)
- [X] T003 [US1] Padding and gaps by FR-001 in the same files and src/MenuRow.tsx

## Phase 2: User Story 2 — Every spacing step has a rule (P1)

- [X] T004 [US2] Describe the steps in docs/design-system.md, section «Spacing» (FR-004)
- [X] T005 [US2] Create tests/unit/spacing.test.ts: the code uses only the steps, the document equals FR-003
- [X] T006 [US2] Figma plugin: descriptions in the variables and on the board «Spacing» (not in git)

## Phase 3: User Story 3 — Every component is described (P2)

- [X] T007 [US3] Add the missing components to docs/design-system.md (FR-005)
- [X] T012 [US3] The list is as high as every other field: src/Auth.tsx, tests/e2e/popups.spec.ts

## Phase 4: User Story 4 — The three places say the same (P2)

- [ ] T008 [US4] The designer runs the plugins; compare colours, text styles, spacing and components; fix differences
- [ ] T009 [US4] Clean the kit file of old versions, together with the designer

## Phase 4a: Components by levels ([components.md](components.md))

- [X] T013 Describe and check the Button: variants, parts, states, what breaks the standard
- [X] T014 The designer confirms the Button, with the look of Hover
- [X] T015 One Button component in the code by the confirmed description; tests; docs/design-system.md
- [X] T016 Secondary in its places, «Cancel» first in a delete, one TextAction in the code; tests; docs/design-system.md
- [X] T017 The designer confirms the hover of a Text action
- [X] T018 Describe and check the Icon button
- [X] T019 The designer chooses the colours of the Icon button: as Secondary, without the frame
- [X] T020 One IconButton in the code; tests; docs/design-system.md
- [X] T021 Describe the Input: frame and four states
- [X] T022 The designer confirms the Input: frame, states, corner radius 2
- [X] T023 One Input in the code; role border/field; tests; docs/design-system.md; the Colours plugin

## Phase 5: Release

- [X] T010 CLAUDE.md, docs/roadmap.md; all checks pass
- [ ] T011 After the designer says so: commit, pull request, merge, deploy
