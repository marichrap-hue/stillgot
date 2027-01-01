# Implementation Plan: Kit by the standards

**Branch**: `010-kit-standards` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

One component `PopupHeader` and the same padding in every popup; a table of steps with descriptions in
`docs/design-system.md`; a test that keeps the code on the scale and the document equal to it; a local Figma plugin
that writes the same descriptions. Then the missing components and the comparison of the three places.

**Language/Version**: TypeScript (strict), React 19, Tailwind CSS 4.3. No new packages, no database change.

**Testing**: Vitest (steps in the code and in the document), Playwright (measured popups, desktop and mobile)

## Constitution Check

| Principle | Check | Result |
|---|---|---|
| II. Design system only | The document changes together with the code; one header for all popups | Pass |
| IV. Calendar fits the screen | The calendar is not touched; popups fit the phone | Pass |
| VI. No hard-coded text | No text changes | Pass |
| VIII. Zero budget | Nothing new | Pass |
| IX. Quality gates | Vitest and Playwright; branch + PR | Pass |
| X. Designer decides | The rule for popups confirmed on 2027-01-01 | Pass |

Principles I, III, V, VII are not touched.

## Files

`src/Popup.tsx` (new), `src/Schedule.tsx`, `src/Share.tsx`, `src/Profile.tsx`, `src/CalendarSettings.tsx`,
`src/CheckNumbers.tsx`, `src/MenuRow.tsx`; `tests/unit/spacing.test.ts`, `tests/e2e/popups.spec.ts` (new);
`docs/design-system.md`, `docs/roadmap.md`, `CLAUDE.md`. The Figma plugin stays outside git.
