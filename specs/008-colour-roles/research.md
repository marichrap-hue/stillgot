# Research: New colours in two levels

## R1. Where the two levels live

- **Decision**: both in `src/index.css`. The palette is plain variables (`--white`, `--gray-100`, …
  `--red-700`). The roles are Tailwind theme variables that point to the palette. Tailwind's own colours
  are switched off (`--color-*: initial`).
- **Rationale**: a screen has no way to use `gray-100` directly, because no such name exists for it. FR-003
  is kept by the build, not by attention. Checked in a trial build with the installed Tailwind 4.3.5.
- **Alternatives**: palette as theme colours too — then `bg-gray-100` works on a screen and the rule is
  only a promise.

## R2. Names in the code

- **Decision**: Tailwind has separate groups for text, background, border and outline. The roles use them:

| Role | In code |
|---|---|
| `text/primary`, `text/secondary`, `text/muted`, `text/inverse` | `text-primary`, `text-secondary`, `text-muted`, `text-inverse` |
| `surface/light`, `surface/grey`, `surface/inverse`, `surface/disabled` | `bg-surface-light`, `bg-surface-grey`, `bg-surface-inverse`, `bg-surface-disabled` |
| `border/strong`, `border/subtle` | `border-strong`, `border-subtle`; `outline-strong` for the focus outline |
| `error` | `text-error`, `bg-error`, `border-error` |

- **Rationale**: the name is the Figma name with a dash instead of the slash. A text colour cannot be used
  as a background by mistake.
- **Alternatives**: one group for all — gives `text-text-primary`, `border-border-strong`.

## R3. A passed day and an inactive button on two backgrounds

- **Decision**: two small utilities, `on-light` and `on-grey`. Each sets the background (`surface/light` or
  `surface/grey`) and tells what is inside it which roles a passed day and an inactive button take:

| | `on-light` | `on-grey` |
|---|---|---|
| Passed day | `surface/grey` | `surface/light` |
| Inactive button | `surface/grey` | `surface/disabled` |
| Text of an inactive button | `text/secondary` | `text/inverse` |

  Curtains, popups, the dialog, log in, sign up and new password use them instead of a plain background. The
  page itself is `on-light`, so a button outside any of them still has a look.
- **Rationale**: the nearest background decides. A white popup opened on a grey curtain has the white look
  inside by itself, and while curtains slide each keeps its own. No component has to know where it stands.
- **Alternatives**: pass the background to every component — many extra parameters, easy to forget one.

## R4. Which old name becomes which role

- **Decision**: the table in [data-model.md](./data-model.md). `muted` splits: the number of «Planned»
  stays `text/muted` (36px), everything smaller becomes `text/secondary` (FR-007).
- **Rationale**: only large text may have a contrast of 3 (Gray 500 has 3.85 on White, 3.14 on Gray 100).

## R5. Inactive buttons

- **Decision**: one look for all main and delete buttons, taken from R3; the 60% opacity goes away. The row
  «No result» in the dialog takes `surface/grey` with `text/secondary`: the dialog is always white. The
  small text action «Stop sharing» while waiting is `text/secondary`.
- **Rationale**: FR-009, FR-007.

## R6. Contrast

- **Decision**: a unit test reads the values from `src/index.css` and counts the contrast of every pair of
  text and background that the product uses. Counted now:

| Text | on White | on Gray 100 | Norm |
|---|---|---|---|
| Gray 900 | 16.96 | 13.8 | 4.5 |
| Gray 700 | 8.25 | 6.72 | 4.5 |
| Gray 500, from 24px | 3.85 | 3.14 | 3 |
| Red 700 | 5.81 | 4.73 | 4.5 |

  White on Red 700 has 5.81, White on Gray 900 has 16.96. White on Gray 300 (inactive button on grey) has
  2.1: exempt by WCAG 1.4.3, chosen by the designer.
- **Alternatives**: a package for accessibility checks — a new dependency for one rule.

## R7. How to prove that only colours changed

- **Decision**: before the change, record the position and size of every element on the main screens
  (desktop and mobile); after it, record again and compare. A one-time check, not kept in the repo.
  In the repo stay the tests of `layout.spec.ts` and the new `colours.spec.ts`, which reads real colours
  from the screen, not names in the code.
- **Rationale**: SC-005. Screenshots in the repo would differ between computers.
