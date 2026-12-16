---
description: "Tasks for Amount, sessions and price"
---

# Tasks: Amount, sessions and price

**Input**: Design documents from `specs/002-new-calendar-calculation/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [quickstart.md](quickstart.md)

**Tests**: Required — constitution principle IX and spec FR-015. Vitest for the rules and texts,
Playwright for the form and the dialog (mocked Supabase, fixed clock from `tests/e2e/mock-supabase.ts`).
Tests are written first and must fail before the change they check. This feature's screen tests
live in their own file `tests/e2e/sessions-divide.spec.ts`.

**Organization**: by user story of the spec: US1 the third number (P1), US2 changing keeps the
amount (P1), US3 the «Sessions don't divide evenly» dialog (P1), US4 keyboard and screen reader (P2).
All stories use the rules module from Phase 2; US4 checks the dialog from US3.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US4

---

## Phase 1: Setup

- [X] T001 Create branch `002-new-calendar-calculation` from `main` after the documents of this feature are merged into `main`; confirm `git config user.email` is the personal one (see CLAUDE.md)

---

## Phase 2: Foundational (blocks all stories)

**Purpose**: texts with numbers, the new texts, and the empty rules module

- [X] T002 [P] Write tests/unit/i18n.test.ts (research R6): `t(key, values)` replaces every `{name}` with its value; a key without placeholders is returned as before; a missing value leaves `{name}` visible. Run: fails
- [X] T003 Extend `t()` in src/i18n.ts with an optional `values` argument for `{name}` placeholders. Run T002: passes
- [X] T004 [P] Extend tests/unit/locales.test.ts (research R6): also read the texts table of specs/002-new-calendar-calculation/spec.md (columns Key · English · Ukrainian · German, found by the first-column label) and map it to keys `newCalendar.amount` (Amount label), `checkNumbers.title` (Popup title), `.question`, `.keepAmount` (Option 1 label), `.priceBecomes` (Option 1 result), `.keepPrice` (Option 2 label), `.amountBecomes` (Option 2 result), `.apply` (Button), `.close` (Close icon label); «exactly the keys» = keys of all three specs; every key equals its spec text word for word in en, uk and de. Run: fails
- [X] T005 Add the 9 texts to src/locales/en.json, src/locales/uk.json, src/locales/de.json exactly as in the spec table; replace the hard-coded «Amount» label in src/NewPack.tsx with `t('newCalendar.amount')`. Run T004: passes
- [X] T006 Create src/packNumbers.ts with the types of data-model.md (`Form.amount`, `Form.price`, `Form.sessions`, `Form.filledFirst`, `Form.calculated`; `Popup.amount`, `Popup.price`, `Popup.sessions`, `Popup.choice`, `Popup.exact`) and the number helpers of research R7: read a number (decimal comma = dot; empty or not a number = not filled), money format (at most 2 decimals, no trailing zeros), exact result (at most 3 decimals), round sessions (nearest, half up, at least 1), «whole» check with a small floating-point tolerance

**Checkpoint**: texts and helpers ready; the form still works as before

---

## Phase 3: User Story 1 — The third number fills itself in (P1) 🎯 MVP

**Goal**: any two of Amount, Sessions, Price give the third, when the person leaves the field (research R2)

**Independent test**: in an empty form, try each pair of fields and check the third

- [X] T007 [P] [US1] Write tests/unit/pack-numbers.test.ts, part «two fields» (spec US1 1–4, FR-001, FR-005, edge cases): 750 + 10 → Price 75; 750 + 7 → Price 107.14, no popup; 75 + 10 → Amount 750; 750 + 75 → Sessions 10; 1000 + 3 → 333.33; 37,5 read as 37.5; one field → nothing calculated; clearing one of two typed fields empties the calculated one (`Form.calculated`, data-model.md); `Form.filledFirst` is the first field typed into. Run: fails
- [X] T008 [US1] Implement in src/packNumbers.ts the «leave field» event with two filled fields (data-model.md «Rules as changes», first line) and clearing. Run T007: passes
- [X] T009 [P] [US1] Write tests/e2e/sessions-divide.spec.ts, part «third number»: the four pairs of spec US1 show the third number after Tab, not while typing; a typed fraction in Sessions (9.5) still gives the existing E12 on «Create calendar»; «Create calendar» saves `total` and `amount` as before (FR-016). Run: fails
- [X] T010 [US1] Rewire src/NewPack.tsx: remove the old rules (`priceAuto`, `autoPrice`, `onPrice` / `onAmount` / `onTotal` calculations); fields only store what is typed; on blur, and before «Create calendar» runs its checks, pass the event to src/packNumbers.ts and show its result; update the comment at the top of the file. Run T009 and the existing tests/e2e/errors.spec.ts, layout.spec.ts, session-word.spec.ts: pass

**Checkpoint**: US1 works on its own; fractions are not handled yet (no popup)

---

## Phase 4: User Story 2 — Changing one number keeps the amount (P1)

**Goal**: with all three filled, Sessions → Price follows; Price → Sessions follows; Amount → Sessions follows, Price stays

**Independent test**: with 750 / 10 / 75, change Sessions, then Price, then Amount

- [X] T011 [P] [US2] Extend tests/unit/pack-numbers.test.ts, part «all three» (spec US2 1–4, FR-002–FR-004): Sessions 12 → Price 62.5, Amount 750; Price 50 → Sessions 15; Amount 900 → Sessions 12, Price 75; Amount 800 → result «popup needed» with 10.667. Run: fails
- [X] T012 [US2] Implement in src/packNumbers.ts the three «all filled» rules (data-model.md «Rules as changes», lines 2–4), returning «popup needed» with the popup numbers instead of a fractional Sessions. Run T011: passes
- [X] T013 [P] [US2] Extend tests/e2e/sessions-divide.spec.ts, part «keeps the amount»: spec US2 1–3 after Tab. Run: fails until T012 is wired (T010 already passes events through), then passes

**Checkpoint**: US1 and US2 work; a fraction leaves Sessions as it was (popup in US3)

---

## Phase 5: User Story 3 — «Sessions don't divide evenly» (P1)

**Goal**: a fractional sessions result opens the dialog; the person corrects the numbers, chooses what to keep and applies, or closes

**Independent test**: Amount 750, Price 80; complete the dialog with each option; then close it

- [X] T014 [P] [US3] Extend tests/unit/pack-numbers.test.ts, part «popup» (spec US3 1–6, FR-007–FR-011, edge cases): opening numbers 750 / 80 / 9 with exact 9.375 (`Popup.exact`, `Popup.sessions`, data-model.md); options 83.33 and 720; Sessions 10 → 75 and 800; 9.5 → 10; 0.75 → 1; 0.05 → 1; numbers that match → no choice; invalid input → no results, Apply not allowed; Apply keepAmount → 750 / 9 / 83.33; Apply keepPrice → 720 / 9 / 80; Close → only `Form.filledFirst` keeps its value. Run: fails
- [X] T015 [US3] Implement in src/packNumbers.ts the popup part of data-model.md (`Popup.*`: open, input change, apply, close). Run T014: passes
- [X] T016 [P] [US3] Extend tests/e2e/sessions-divide.spec.ts, part «dialog»: 750 + 80 + Tab opens the dialog titled «Sessions don't divide evenly» with the question, inputs 750 / 80 / 9, «Keep amount» chosen; Sessions 10 updates both results; Apply with each choice fills the form; Close and Esc keep only the first-typed field; changing Price from 75 to 80 in a full form opens it (US3 6); invalid input shows E10 / E11 / E12 under it, «—» results and a disabled Apply; matching numbers hide the choice; the form behind is dimmed and can't be clicked; on the phone (375×812) the dialog fits the screen with fields one under another. Run: fails
- [X] T017 [US3] Create src/CheckNumbers.tsx (research R4, R5; docs/design-system.md Dialog, Scrim, Option): native `<dialog>` opened with `showModal()`, `::backdrop` = Scrim, header with title and Close (same as the popover header), body with the question, three `Field`s, the two Option rows as native radios in a `fieldset`, one black «Apply» (`SubmitButton` look, disabled when not allowed); all texts through `t()`; numbers from src/packNumbers.ts
- [X] T018 [US3] Open src/CheckNumbers.tsx from src/NewPack.tsx when src/packNumbers.ts returns «popup needed»; Apply and Close pass their events back; «Create calendar» does not submit while the dialog is open. Run T016: passes

**Checkpoint**: the whole calculation works with a mouse

---

## Phase 6: User Story 4 — Keyboard and screen reader (P2)

**Goal**: the dialog is fully usable by keyboard and screen reader

**Independent test**: complete US3 with the keyboard only

- [X] T019 [P] [US4] Extend tests/e2e/sessions-divide.spec.ts, part «keyboard» (spec US4 1–4, FR-012): on open, focus is in the dialog on Amount; the dialog has the question as its description; Tab and Shift+Tab stay inside; Esc = Close; after Apply or Close focus is back on the field the person left; arrow keys switch the choice; each option's accessible name is its full text (label and result). Run: fails where not yet true
- [X] T020 [US4] Fix src/CheckNumbers.tsx until T019 passes: `aria-labelledby` the title, `aria-describedby` the question, focus return to the field left, visible focus outline on the chosen row (look B)

**Checkpoint**: all stories done

---

## Phase 7: Polish

- [X] T021 [P] Update specs/001-baseline-current-behaviour/spec.md S6 «Calculation rules (today)»: point to spec «Amount, sessions and price» instead of the old rules
- [X] T022 [P] Update CLAUDE.md: the design decision «Price per session: today it is never changed automatically…» → the new rules in short; code map rows for src/packNumbers.ts and src/CheckNumbers.tsx
- [X] T023 [P] Check contrast of the Option states (Selected, Default, No result) and the dialog texts against WCAG 2.2 AA (SC-004) with the tokens in src/index.css; note the result in the pull request
- [X] T024 Run everything from quickstart.md: types, lint, `npm test`, `npm run test:e2e`, build — all pass
- [ ] T025 Mark finished tasks [X] here; after merge and `npm run deploy`, move item 2 to Done in docs/roadmap.md (on `spec-kit`, only on the designer's command)

---

## Dependencies

- Phase 1 → Phase 2 → US1 → US2 → US3 → US4 → Polish.
- US2 needs US1's wiring in the form (T010). US3 needs US2's «popup needed» result (T012). US4 checks the dialog of US3.
- Within a story: tests first (fail) → rules → screen.

## Parallel examples

- Phase 2: T002 and T004 together (different test files); then T003 and T005.
- US1: T007 and T009 together.
- US3: T014 and T016 together; T017 while T015 is being finished only if the popup types from T006 are stable.
- Polish: T021, T022, T023 together.

## Implementation strategy

- **MVP**: Phases 1–3 (US1) — the third number fills itself in; already better than today.
- Then US2 and US3 together make the rules complete (the dialog is what keeps Sessions whole) — release only after US3, so a fraction never reaches a saved calendar.
- US4 before the pull request (constitution V).
- One pull request with all phases; release with `npm run deploy` after merge, on the designer's command.
