# Implementation Plan: Session and friendly errors

**Branch**: `003-session-and-friendly-errors` (code, from `main`); documents on `spec-kit` |
**Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

The paid unit is renamed from «class» / «lesson» to **session** in the interface, the code, the
docs and the database. Error messages get the designer's friendly texts, and every server or
connection error shows one generic text, with the technical text kept in the browser console only.
All texts touched by the feature move into three translation files (EN / UK / DE); the site keeps
showing English. The project gets its first tests (Vitest and Playwright). Details:
[research.md](research.md).

## Technical Context

**Language/Version**: TypeScript (strict) on Node 24; SQL (Postgres, Supabase)

**Primary Dependencies**: React 19, Vite 8, Tailwind CSS 4, supabase-js 2. New, for development only:
Vitest, Playwright (research R6). No new runtime dependency (research R1).

**Storage**: Supabase Postgres — table `lessons` renamed to `sessions`, function `get_shared_pack`
updated (research R4, [data-model.md](data-model.md),
[contracts/get-shared-pack.md](contracts/get-shared-pack.md))

**Testing**: Vitest (logic, texts, naming scan); Playwright (screens, Supabase calls mocked)

**Target Platform**: modern desktop and mobile browsers; hosting on Vercel (Hobby)

**Project Type**: single-page web application with a hosted database

**Performance Goals**: no change; texts are bundled with the app, no extra loading

**Constraints**: zero budget; the database change is run by hand in Supabase and followed straight
away by `npm run deploy`; no service-role key

**Scale/Scope**: 7 labels, 12 error groups, 1 table, 1 database function, ~8 source files, 4 docs

## Constitution Check

*GATE: checked before Phase 0 and again after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Facts, not decisions | Only words change; nothing reminds or decides | Pass |
| II. Design system only | No new component: errors use the existing error text and field error styles | Pass |
| III. One primary action | No screen gets a new button | Pass |
| IV. Calendar fits the screen; desktop and mobile | Longer error texts (E12 under the narrow Sessions field, E14 in the popover) wrap; Playwright runs on a desktop and a mobile viewport and checks the calendar still has no scroll | Pass, with test |
| V. WCAG 2.2 AA | Pencil label becomes «Edit session»; colours and positions unchanged | Pass |
| VI. Three languages, no hard-coded text | Every text of this feature comes from `src/locales/*.json`; all three languages present. Other texts stay hard-coded until item 5 — existing gap, not widened | Pass |
| VII. Privacy | Technical errors go only to the browser console, never sent anywhere | Pass |
| VIII. Zero budget | Vitest and Playwright are free; no paid service | Pass |
| IX. Quality gates | First tests added; type check, lint, tests and build before merging; branch and pull request | Pass |
| X. Designer decides | Texts are hers: spec 001 review, German and new Ukrainian labels approved 2026-12-16 | Pass |

Re-check after Phase 1 design: no change, all pass. No violations, so Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/003-session-and-friendly-errors/
├── spec.md
├── plan.md               # this file
├── research.md           # decisions R1–R7, German texts
├── data-model.md         # renamed table and code names
├── quickstart.md         # checks and release steps
├── contracts/
│   ├── texts.md          # translation keys
│   └── get-shared-pack.md
├── checklists/requirements.md
└── tasks.md              # next step: /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── locales/en.json, uk.json, de.json   # new: texts of this feature
├── i18n.ts                              # new: t(key), English for now
├── errors.ts                            # new: friendlyError(err)
├── data.ts                              # Session names, table sessions, key sessions
├── App.tsx                              # load errors, shared page error, «Edit session»
├── Auth.tsx                             # E1–E4 texts, unknown errors above the button
├── NewPack.tsx                          # labels, E8–E12, validateNewPack()
├── Schedule.tsx                         # labels, E14, generic errors, ExistingSession
├── Share.tsx                            # generic error
└── Profile.tsx                          # E4, E18, generic errors, delete warning
supabase/migrations/<timestamp>_rename_lessons_to_sessions.sql   # new
tests/
├── unit/        # Vitest
└── e2e/         # Playwright
vitest.config.ts, playwright.config.ts   # new
README.md, CLAUDE.md, docs/design-system.md, docs/roadmap.md     # words
specs/002-new-calendar-calculation/spec.md                        # words only
```

**Structure Decision**: keep the existing flat `src/` layout; add `src/locales/` for translation
files and `tests/` for the first tests. `package.json` gets `test` and `test:e2e` scripts.

## Release order

1. Pull request merged into `main`.
2. Supabase → SQL Editor: count, run the migration, count again ([quickstart.md](quickstart.md)).
3. `npm run deploy` straight after step 2.
4. Check the site and one existing share link.

## Complexity Tracking

Empty: no constitution violations.
