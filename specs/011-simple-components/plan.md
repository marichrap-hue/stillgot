# Implementation Plan: Simple components

**Branch**: `011-simple-components` | **Date**: 2027-01-01 | **Spec**: [spec.md](spec.md)

## Summary

Option, Paid badge, Counter and Day follow [components.md](components.md). Only the look and the day cell change; no data,
no new packages.

## Technical decisions

- Look: classes and two outline roles in `src/index.css`; changes in `src/App.tsx` and `src/CheckNumbers.tsx`.
- How many sessions fit: `src/dayLines.ts`. `dayLines` is a pure rule with unit tests; `useDayLines` measures the first day
  of the month, because the height depends on the window, the curtains and the number of weeks.
- Hidden sessions stay in the day for screen readers (FR-004).

## Constitution Check

Free: no new services. Texts: the new text is in all three languages. Accessibility: focus is seen on every day, hidden
sessions are read. Tests: unit and end-to-end. No violations.
