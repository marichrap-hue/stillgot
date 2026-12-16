# Implementation Plan: Amount, sessions and price

**Branch**: `002-new-calendar-calculation` (code); documents on `spec-kit` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

The «+ New» form gets new rules linking Amount, Sessions and Price per session: any two give the
third; once all three are there, Sessions and Price follow each other while Amount stays, and a new
Amount keeps the price. Sessions are always whole: a fractional result opens the «Sessions don't divide evenly»
dialog over the dimmed form, where the person corrects the numbers and chooses to keep the amount or
the price. The rules live in one small logic module with unit tests; the dialog is built from the
design-system parts the designer added to Figma (Dialog over a Scrim, Option look B). No database
change: only Sessions and Amount are saved, as today.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Vite 8

**Primary Dependencies**: Tailwind CSS 4, Pixelarticons; native `<dialog>` and native radio inputs
(no new library)

**Storage**: Supabase table `packs` — unchanged (research R8)

**Testing**: Vitest (rules, formatting, texts), Playwright (form and dialog, desktop and mobile,
keyboard; mocked Supabase, fixed clock)

**Target Platform**: modern browsers, desktop and mobile

**Project Type**: single-page web app

**Performance Goals**: calculation is instant (pure arithmetic on three numbers)

**Constraints**: design-system parts only; texts from translation files; WCAG 2.2 AA; free plans only

**Scale/Scope**: 1 logic module, 1 dialog component, changes in the «+ New» form, `t()` with
placeholders, 3 translation files, tests, docs (spec «Product description» S6, design system,
CLAUDE.md)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Facts, not decisions | The form only calculates what the person typed; nothing is decided for them | Pass |
| II. Design system only | Dialog, Scrim and Option (look B) are in the Figma «Design system» (added 2026-12-16 with the «Stillgot Kit — Dialogs» plugin); `docs/design-system.md` gets them in this plan | Pass |
| III. One primary action | The dialog is modal: while it is open the form behind is inert, and «Apply» is the only black button in reach | Pass |
| IV. Calendar fits the screen | Not touched (the form is in «+ New») | Pass |
| V. Accessibility | Native `<dialog>` (focus moves in, stays in, Esc closes), native radios (arrow keys), focus returns to the field; screen tests with the keyboard | Pass |
| VI. No hard-coded text | All new texts in `src/locales/{en,uk,de}.json`, checked against the spec table by a test; UK and DE wait for approval | Pass |
| VII. Privacy | No new data, no new requests | Pass |
| VIII. Zero budget | Nothing new to pay for | Pass |
| IX. Quality gates | Logic and screen tests first; branch + PR | Pass |
| X. Designer decides | Rules, popup texts, look B decided by the designer; moment of calculation (R2) and UK / DE texts approved 2026-12-16 | Pass |

Post-design re-check: unchanged; all gates pass.

## Project Structure

### Documentation (this feature)

```text
specs/002-new-calendar-calculation/
├── spec.md              # incl. the texts table (EN / UK / DE)
├── plan.md              # this file
├── research.md          # decisions R1–R9
├── data-model.md        # form state and the rules as state changes
├── quickstart.md        # how to check it
├── checklists/requirements.md
└── tasks.md             # next step: /speckit-tasks
```

No `contracts/`: nothing outside the app changes; the saved calendar is the same.

### Source Code (repository root)

```text
src/
├── packNumbers.ts         # NEW: the rules — calculate the third number, fraction check, popup numbers, apply, close
├── CheckNumbers.tsx       # NEW: the «Sessions don't divide evenly» dialog (Dialog + Scrim + Field + Option + Button)
├── NewPack.tsx            # uses packNumbers; opens the dialog when a field is left with a fraction pending
├── i18n.ts                # t(key, values) — placeholders like {amount}
└── locales/{en,uk,de}.json  # newCalendar.amount, checkNumbers.*

tests/
├── unit/pack-numbers.test.ts        # NEW: FR-001–FR-011 rules and edge cases
├── unit/i18n.test.ts                # NEW: placeholders filled
├── unit/locales.test.ts             # also checks the texts of this spec
└── e2e/sessions-divide.spec.ts    # NEW: form + dialog, keyboard, phone

specs/001-baseline-current-behaviour/spec.md   # S6 calculation rules → points to this spec
docs/design-system.md                          # Dialog, Scrim, Option
CLAUDE.md                                      # the price design decision is replaced
```

**Structure Decision**: same single web app. The rules are a pure module so every case in the spec
is a unit test; the form only wires fields to it.

## Complexity Tracking

None.
