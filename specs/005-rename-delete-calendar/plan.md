# Implementation Plan: Rename and delete a calendar

**Branch**: `005-rename-delete-calendar` (code); documents on `spec-kit` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

The settings cog of a single calendar stops showing «Coming soon» and opens a «Calendar settings»
popover built like the Profile popover: two rows, «Rename» (Name field + «Save name») and «Delete
calendar» (warning, then the red «Delete for good» or «Cancel»). Rename updates the calendar's name
with the «+ New» name checks (E8, E9); delete removes the calendar, and the database already removes
its sessions with it. The «All» curtain loses the cog. No database change; new texts go to the three
translation files.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Vite 8

**Primary Dependencies**: supabase-js (update / delete on `packs`), Tailwind CSS 4, Pixelarticons

**Storage**: Supabase Postgres, table `packs` — no migration (research R2)

**Testing**: Vitest (name check, texts), Playwright (popover, rename, delete, errors; desktop and
mobile; mocked Supabase, fixed clock)

**Target Platform**: modern browsers, desktop and mobile

**Project Type**: single-page web app

**Performance Goals**: no visible change; one request per save or delete, then the calendars reload
as after every other change

**Constraints**: only existing design-system parts; texts from translation files; free plans only

**Scale/Scope**: 1 new popover component, small changes in App, Profile, data and the name check;
3 translation files; tests; spec «Product description» and design-system notes

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Facts, not decisions | Only rename and delete; nothing is decided for the person | Pass |
| II. Design system only | Popover, Field, Button, text actions, red destructive confirm and the Profile row list — all already in `docs/design-system.md`; no new component (research R1) | Pass |
| III. One primary action | Rename: one black «Save name». Delete: the red «Delete for good» is a destructive confirm, like «Delete my account for good» in Profile; the first step is a text action | Pass |
| IV. Calendar fits the screen | Popover floats over the calendar like Share and Profile; screen test on mobile | Pass |
| V. Accessibility | Rows, field and buttons are real buttons and inputs, reachable by keyboard; Esc closes | Pass |
| VI. No hard-coded text | Every new text in `src/locales/{en,uk,de}.json`, checked against the spec table by a test | Pass |
| VII. Privacy | The database rule «packs: own rows» lets a person change or delete only their own calendars (research R2) | Pass |
| VIII. Zero budget | Nothing new to pay for | Pass |
| IX. Quality gates | Unit and screen tests first; branch + PR | Pass |
| X. Designer decides | Scope, «All» without cog and the texts approved by the designer | Pass |

Post-design re-check: unchanged — all pass. Texts approved 2026-12-16.

## Project Structure

### Documentation (this feature)

```text
specs/005-rename-delete-calendar/
├── spec.md              # incl. the table of new texts (EN / UK / DE)
├── plan.md              # this file
├── research.md          # decisions R1–R6
├── data-model.md        # what rename and delete change
├── quickstart.md        # how to check it
├── checklists/requirements.md
└── tasks.md             # next step: /speckit-tasks
```

No `contracts/`: nothing outside the app changes; the shared page keeps using `get_shared_pack`
(a deleted calendar simply is not found → «This link no longer works.»).

### Source Code (repository root)

```text
src/
├── CalendarSettings.tsx   # NEW: cog button + «Calendar settings» popover (Rename, Delete calendar)
├── MenuRow.tsx            # NEW: the row of Profile, moved out so both popovers use it (research R1)
├── Profile.tsx            # imports MenuRow instead of its own copy
├── App.tsx                # cog → CalendarSettings for a single calendar; none in «All»; ComingSoon removed
├── data.ts                # renamePack(id, name), deletePack(id)
├── validateNewPack.ts     # calendar name check (E8, E9) exported for reuse
└── locales/{en,uk,de}.json  # calendarSettings.* texts

tests/
├── unit/calendar-name.test.ts       # NEW: name check for rename (own name, case, spaces)
├── unit/locales.test.ts             # also checks the texts of this spec
└── e2e/calendar-settings.spec.ts    # NEW: popover, rename, delete, «All», shared link, errors, mobile

specs/001-baseline-current-behaviour/spec.md   # FR-008, cog tooltip, «All» (FR-013)
docs/design-system.md                          # popovers list; Tooltip no longer used
docs/roadmap.md, CLAUDE.md                      # item 14 split; code map
```

**Structure Decision**: same single web app. The new popover gets its own file like `Share.tsx` and
`Profile.tsx`; the row list moves to a small shared file so the two popovers look and behave the same.

## Complexity Tracking

None.
