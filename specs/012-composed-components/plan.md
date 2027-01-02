# Implementation Plan: Composed components

**Branch**: `012-composed-components` | **Date**: 2027-01-02 | **Spec**: [spec.md](spec.md)

## Summary

Components are confirmed and made one by one, as [components.md](components.md) says. No data, no new packages.

## Technical decisions

- Calendar header stays in `src/App.tsx`. The width of the month comes from the names themselves, laid invisibly in the
  same place, so it is right for any font and language.
- Dropdown of views: `src/ViewMenu.tsx`, a menu button with `menuitemradio`. Not the list of the browser: it cannot show
  «Coming soon» in our look.

## Constitution Check

Free: no new services. Texts: new texts in all three languages. Accessibility: the list works from the keyboard, the
disabled view is read out. Tests: unit (texts) and end-to-end. No violations.
