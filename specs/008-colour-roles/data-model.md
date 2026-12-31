# Data model: New colours in two levels

Nothing is stored. The tables below are the whole model. Palette and roles: FR-001 and FR-002 in
[spec.md](./spec.md).

## Old name → role

| Old name | Where | Role |
|---|---|---|
| `ink` | text, icons | `text/primary` |
| `ink` | lines, borders, focus outline | `border/strong` |
| `ink` | main button, Paid badge, planned day, chosen option | `surface/inverse` |
| `ink` 5%, 25% | pointer over a day, page behind the dialog | `surface/inverse` 5%, 25% |
| `paper` | page, white curtain, popups, dialog | `surface/light` |
| `paper` | text on black and red | `text/inverse` |
| `strip` | grey curtain, log in, new password, shared view | `surface/grey` |
| `passed` | passed day | by background: `surface/grey` or `surface/light` |
| `passed` | inactive button | by background: `surface/grey` or `surface/disabled` |
| `passed` | option «No result» | `surface/grey` |
| `muted` | text of a passed day, hints, notes, values in a popup | `text/secondary` |
| `muted` | text of an inactive button | by background: `text/secondary` or `text/inverse` |
| `muted` | counter «Planned»: label | `text/secondary` |
| `muted` | counter «Planned»: number | `text/muted` |
| `weekday` | names of the days | `text/secondary` |
| `line` | lines between weeks and rows | `border/subtle` |
| `error` | errors, delete buttons | `error` (new value) |

## Backgrounds

Every place that sets a background is one of two: light (`surface/light`) or grey (`surface/grey`). The
nearest one around a passed day or a button decides its look (research, R3).

| Light | Grey |
|---|---|
| the page itself, white curtain, «+ New» with calendars, sign up, popups, dialog | grey curtain, «+ New» without calendars, log in, new password, shared view |

## Rules

- A role points to exactly one palette colour.
- A palette colour is never named on a screen.
- `text/muted` only from 24px.
