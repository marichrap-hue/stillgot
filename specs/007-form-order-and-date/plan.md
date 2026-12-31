# Implementation Plan: Order and date in the new calendar form

**Branch**: `007-form-order-and-date` (code); documents on `spec-kit` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

One list holds the order price → sessions → amount. The «+ New» form, the dialog «Sessions don't divide
evenly» and the checks on «Create calendar» all read it, so they cannot differ (FR-001 – FR-004). The
form remembers the payment date only once the person has touched it; until then it shows the current day
(FR-005 – FR-008). A cross in the field clears the date, a calendar icon opens the picker (FR-012). No
database change.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Vite 8

**Primary Dependencies**: none new

**Storage**: unchanged; `packs.paid_on` already accepts an empty date

**Testing**: Vitest (order of checks, today's date), Playwright (desktop and mobile, mocked Supabase,
fixed clock)

**Target Platform**: modern browsers, desktop and mobile (https://stillgot.vercel.app)

**Project Type**: single-page web app

**Performance Goals**: no visible change

**Constraints**: calculations, visible texts and the look of the other fields unchanged (FR-009)

**Scale/Scope**: seven source files, none new; translation files; tests; earlier documents; design system

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Facts, not decisions | The date is a proposal the person can change or clear | Pass |
| II. Design system only | «Date field» described in `docs/design-system.md` first; Figma updated by the designer; no new token | Pass |
| III. One primary action | «Create calendar» stays the only one | Pass |
| IV. Calendar fits the screen | Calendar untouched; form checked on desktop and mobile | Pass |
| V. Accessibility | Tab and screen reader order equal the order on the screen (FR-002) | Pass |
| VI. No hard-coded text | Names of the two icons in three languages; existing hard-coded labels are backlog, not widened | Pass |
| VII. Privacy | Nothing new is stored or sent | Pass |
| VIII. Zero budget | Nothing new to pay for | Pass |
| IX. Quality gates | Vitest and Playwright for every user story; branch + PR | Pass |
| X. Designer decides | Layout, shared order and the date rule set by the designer on 2026-12-31 | Pass |

Post-design re-check (after Phase 1): unchanged — all pass.

## Project Structure

### Documentation (this feature)

```text
specs/007-form-order-and-date/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1–R6
├── data-model.md        # order of the fields, life of the date
├── quickstart.md        # how to check it
├── checklists/requirements.md
└── tasks.md
```

No `contracts/`: nothing outside the app changes.

### Source Code (repository root)

```text
src/
├── validateNewPack.ts   # NUMBER_FIELDS, the one order; checks follow it
├── packNumbers.ts       # takes NumberField from there; calculation untouched
├── NewPack.tsx          # number fields drawn from the list, two rows; the date
├── Auth.tsx             # DateField next to PasswordField: cross and calendar in the field
├── CheckNumbers.tsx     # fields and first focus from the list
├── App.tsx              # keeps «today» and renews it when the person comes back to the form
└── sessionState.ts      # localDay(now): the day by the device's clock

tests/unit/
├── new-pack-validation.test.ts   # new order
└── session-state.test.ts         # localDay

tests/e2e/
├── sessions-divide.spec.ts       # new order in the dialog
├── new-calendar-empty.spec.ts    # the next form holds today's date
└── new-calendar-order-date.spec.ts  # NEW: US1–US3

specs/001…, 002…, 006…/spec.md, CLAUDE.md     # old order and empty date (FR-011), code map
docs/roadmap.md                               # item 22
```

**Structure Decision**: single web app, same folders as before.

## Complexity Tracking

None.
