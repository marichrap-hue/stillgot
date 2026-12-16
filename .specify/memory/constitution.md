# Stillgot Constitution

Stillgot is a personal, zero-budget product by designer Maryna Petrenko.

## Core Principles

### I. Purpose: Facts, Not Decisions

Stillgot shows how many prepaid sessions are used, planned and left, so it is visible when the
paid ones run out.

- The product MUST show facts. It MUST NOT decide, or remind, when to pay.
- Anyone can use it: a student for themselves, or a coach with one calendar per client.
- There MUST NOT be a separate client or coach role.

### II. Design System Only

- Screens MUST be built only from components and tokens of the design system
  (`docs/design-system.md` and the Figma file "Design system").
- A new component MUST go into the design system first, and only then onto a screen.

### III. One Primary Action per Screen

- Each screen MUST have exactly one primary action (one black button).
- Secondary actions MUST follow established usability conventions.

### IV. Calendar Fits the Screen

- The calendar MUST always fit the screen without scrolling.
- Desktop and mobile are equally important: a feature is not done until it works on both.

### V. Accessibility (WCAG 2.2 AA)

- Every screen MUST meet WCAG 2.2 AA, including full keyboard use and colour contrast.

### VI. Three Languages, No Hard-Coded Text

- The interface MUST be available in English, Ukrainian and German.
- All interface text MUST come from translation files. Text MUST NOT be hard-coded.

### VII. Privacy

- Each user MUST see only their own data.
- No ads and no trackers. The only analytics allowed are anonymous, cookieless visit counts.

### VIII. Zero Budget

- Only free plans MAY be used: no paid services and no paid domain.

### IX. Quality Gates

- Every new feature MUST ship with tests: Vitest for logic, Playwright for screens.
- Type check, lint, tests and build MUST pass before merging.
- Changes MUST go through a branch and a pull request.

### X. Design Decisions Belong to the Designer

- Design decisions belong to the designer.
- Implementation MUST NOT change agreed UX without her approval.

## Existing Code and Backlog

Some principles are not yet true in the existing code (languages, tests, keyboard use).

- All principles apply in full to all new work.
- Closing the gaps in existing code is backlog. It is not a reason to block new work, and new
  work MUST NOT widen those gaps.

## Development Workflow

- Work happens on a branch and is merged into `main` through a pull request (Principle IX).
- Before merging: type check, lint, tests and build pass.
- Any change to agreed UX is approved by the designer before it is implemented (Principle X).

## Governance

- This constitution takes precedence over other project practices. Specs, plans and tasks MUST
  be checked against it.
- Amendments are made only by the designer, or with her approval, and are recorded in this file.
- Versioning follows semantic versioning: MAJOR for removing or redefining a principle, MINOR for
  adding a principle or section or materially expanding guidance, PATCH for wording fixes.
- Day-to-day guidance for working on the code lives in `CLAUDE.md`.

**Version**: 1.0.0 | **Ratified**: 2026-12-16 | **Last Amended**: 2026-12-16
