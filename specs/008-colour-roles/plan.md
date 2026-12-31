# Implementation Plan: New colours in two levels

**Branch**: `008-colour-roles` (code); documents on `spec-kit` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

The palette and the roles live in one file, `src/index.css`. Screens can use only roles: the palette is
not available to them (FR-001 – FR-004). A background tells what stands on it how a passed day and an
inactive button look, so the rule for grey and white is written once (FR-005, FR-009). Everything else is
a replacement of old names by roles. No database change, no new text, no new package.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Vite 8, Tailwind CSS 4.3

**Primary Dependencies**: none new

**Storage**: unchanged

**Testing**: Vitest (names, values, contrast, equality with the design system document), Playwright
(colours on the screen, desktop and mobile, mocked Supabase)

**Target Platform**: modern browsers, desktop and mobile (https://stillgot.vercel.app)

**Project Type**: single-page web app

**Performance Goals**: no visible change

**Constraints**: only colours change (FR-010)

**Scale/Scope**: `src/index.css` and ten components; tests; design system; notes in CLAUDE.md

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Facts, not decisions | Not touched | Pass |
| II. Design system only | Both levels go into `docs/design-system.md` first; screens cannot use anything but roles | Pass |
| III. One primary action | Not touched; an inactive button is now clearly not black | Pass |
| IV. Calendar fits the screen | Sizes unchanged; checked on desktop and mobile | Pass |
| V. Accessibility | Contrast of every pair of text and background is a test; the inactive button is exempt in WCAG 1.4.3 itself | Pass |
| VI. No hard-coded text | No text changes | Pass |
| VII. Privacy | Nothing new is stored or sent | Pass |
| VIII. Zero budget | Nothing new to pay for | Pass |
| IX. Quality gates | Vitest and Playwright for every user story; branch + PR | Pass |
| X. Designer decides | Palette, roles, passed day, inactive button and the red set by the designer on 2026-12-31 | Pass |

Post-design re-check (after Phase 1): unchanged — all pass.

## Project Structure

### Documentation (this feature)

```text
specs/008-colour-roles/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1–R7
├── data-model.md        # palette, roles, old name → role
├── quickstart.md        # how to check it
├── checklists/requirements.md
└── tasks.md
```

No `contracts/`: nothing outside the app changes.

### Source Code (repository root)

```text
src/
├── index.css            # palette, roles, the two backgrounds
├── App.tsx              # curtains, badge, counters, calendar, shared view
├── Auth.tsx             # log in; Field, SubmitButton, Button, ErrorText
├── CheckNumbers.tsx     # dialog, options
├── Schedule.tsx, Share.tsx, Profile.tsx, CalendarSettings.tsx, MenuRow.tsx   # popups
├── NewPack.tsx          # lines of the form
└── Curtains.tsx         # a comment only

tests/unit/
└── colours.test.ts              # NEW: values, names, contrast, document = code

tests/e2e/
├── colours.spec.ts              # NEW: US1, US2 on both backgrounds
├── session-state.spec.ts, calendar-settings.spec.ts, new-calendar-order-date.spec.ts   # old names

docs/design-system.md            # both levels, components, rules
docs/roadmap.md, CLAUDE.md       # item 25; design decisions
```

**Structure Decision**: single web app, same folders as before.

## Complexity Tracking

None.
