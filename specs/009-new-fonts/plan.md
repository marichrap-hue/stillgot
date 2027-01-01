# Implementation Plan: New fonts

**Branch**: `009-new-fonts` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

Both fonts come from npm packages and are served by the site itself. Each of the seven text styles is one name
in `src/index.css` that sets the font, the size and the line height on desktop and on the phone; Tailwind's own
sizes are switched off, so a screen can use nothing else. Inputs share one component. No database change, no new
text.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Vite 8, Tailwind CSS 4.3

**Primary Dependencies**: new: `@fontsource/fixel-display`, `@fontsource/kibernetyk-mono` (font files, OFL-1.1)

**Storage**: unchanged

**Testing**: Vitest (styles in the code = document = spec; no old sizes), Playwright (fonts, sizes, long names,
desktop and mobile, mocked Supabase)

**Target Platform**: modern browsers, desktop and mobile (https://stillgot.vercel.app)

**Project Type**: single-page web app

**Performance Goals**: text is readable before the fonts arrive; only Regular and only the needed alphabets load

**Constraints**: the calendar fits the screen (FR-005); colours and texts do not change

**Scale/Scope**: `src/index.css`, `index.html`, `src/main.tsx`, ten components; tests; design system document

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Facts, not decisions | Not touched | Pass |
| II. Design system only | Styles go into `docs/design-system.md` first; screens cannot use other sizes | Pass |
| III. One primary action | Not touched | Pass |
| IV. Calendar fits the screen | Checked on desktop and mobile | Pass |
| V. Accessibility | Text sizes stay at 12 and above, colours unchanged; the muted number stays above 24px | Pass |
| VI. No hard-coded text | No text changes; letters of all three languages checked | Pass |
| VII. Privacy | Better: the page no longer asks Google for a font | Pass |
| VIII. Zero budget | Both fonts are free | Pass |
| IX. Quality gates | Vitest and Playwright; branch + PR | Pass |
| X. Designer decides | Fonts, styles, inputs, buttons and the gap were chosen by the designer on 2027-01-01 | Pass |

Post-design re-check (after Phase 1): unchanged, all pass.

## Project Structure

### Documentation (this feature)

```text
specs/009-new-fonts/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1–R6
├── data-model.md        # old size → style
├── quickstart.md        # how to check it
├── checklists/requirements.md
└── tasks.md
```

No `contracts/`: nothing outside the app changes.

### Source Code (repository root)

```text
index.html               # without Google Fonts
src/main.tsx             # loads the two fonts
src/index.css            # fonts and the seven styles
src/Auth.tsx             # Field, SelectField, INPUT, buttons, titles
src/App.tsx, NewPack.tsx, CheckNumbers.tsx, Schedule.tsx, Share.tsx, Profile.tsx,
    CalendarSettings.tsx, MenuRow.tsx, Curtains.tsx      # styles by name
tests/unit/type.test.ts       # NEW
tests/e2e/fonts.spec.ts       # NEW
docs/design-system.md, docs/roadmap.md, CLAUDE.md
```

**Structure Decision**: single web app, same folders as before.

## Complexity Tracking

None.
