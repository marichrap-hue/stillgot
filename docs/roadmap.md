# Stillgot roadmap

What is done, what is in progress and what comes next. Updated 2026-12-16.
Every new feature goes through Spec Kit (see «How we work» in `CLAUDE.md`) and must follow
`.specify/memory/constitution.md`.

## Done

- 2026-12-16 — Spec Kit adopted: constitution, spec «Product description», spec «Amount,
  sessions and price», roadmap ([pull request #1](https://github.com/marichrap-hue/stillgot/pull/1)).
- 2026-12-16 — 4. Session and friendly errors (`specs/003-session-and-friendly-errors`): «session»
  across the product and the database, friendly error texts, translation files, first tests
  ([pull request #5](https://github.com/marichrap-hue/stillgot/pull/5)); released the same day.
- 2026-12-16 — 12. Sessions pass automatically (`specs/004-sessions-pass-automatically`): a session
  turns «Passed» once it is over (end time, else start time, else end of day), everywhere
  ([pull request #7](https://github.com/marichrap-hue/stillgot/pull/7)); released and checked on the
  live site the same day.

## In progress

### 2. Amount, sessions and price — `specs/002-new-calendar-calculation`

New rules linking Amount, Sessions and Price per session in the «+ New» form, and the «Check the
numbers» popup.

- Done: specify, clarify, designer review.
- **Waiting for design (Maryna):** a dialog over the form and a single-choice option (radio) in the
  Figma file «Design system». Constitution principle II: components first, then screens.
- Then: `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze` → `/speckit-implement` on a new
  branch `002-new-calendar-calculation` from `main` → `/speckit-converge` → pull request.
- Builds on the tests (Vitest, Playwright) and translation files (EN / UK / DE) set up in item 4.

### 14. Calendar settings, required: rename and delete — `specs/005-rename-delete-calendar`

The settings cog of a calendar opens «Calendar settings» with two rows: rename the calendar, and
delete it with its sessions and share link (two steps). «All» has no cog. «Delete account» in the
Profile popover gets the same button. The extended settings are item 20 in the backlog.

- Done: specify, plan (texts approved), tasks, analyze.
- Then: `/speckit-implement` on a new branch `005-rename-delete-calendar` from `main` →
  `/speckit-converge` → pull request → deploy (no database change).

## Next — agreed backlog

Each item becomes its own spec. «Design» means Maryna draws it first.

| # | Feature | Source | Design needed |
|---|---|---|---|
| 3 | Week view (the «Month» switcher) | designer's plan | yes — mockup or a proposal to approve |
| 5 | Three languages EN / UK / DE; page language matches the interface | constitution VI, review note 8 | no |
| 6 | Show amount and currency to the owner | review note 2 | yes |
| 7 | «+ New» form opens empty after a calendar is created | review note 3 | no |
| 8 | Loading indicator: standard first, own design later | review note 6 | later |
| 9 | Notifications about success and failure of actions | review note 5 | yes |
| 10 | Error page for a broken share link | review note 4 | yes |
| 11 | Confirm before logging out | review note 7 | no |
| 13 | A session with «To» but no «From» shows as «–11:00» | spec 001 clarifications (known defect) | no |
| 15 | Improve the mobile experience. Decided 2026-12-16 (phone only, desktop stays): share and settings icons in their own row on the right, above the calendar name; «+ New» form — Amount, Sessions, Currency one under another; the day, Share and Profile popovers centred on a dimmed background | designer's plan, review of item 4 | yes — dimmed background first goes into the Figma «Design system» |
| 16 | Own favicon | cleanup 2026-12-16 | yes |
| 17 | Anonymous, cookieless visit counts (check Vercel free limits first) | constitution VII | no |
| 18 | Close constitution gaps in existing code: tests, keyboard use, WCAG AA | constitution, «Existing Code and Backlog» | no |
| 19 | Subscriptions with auto-renewal; totals per currency (distant future) | designer's plan | yes |
| 20 | Calendar settings, extended: change amount, sessions, price per session, currency, payment date (the required part is item 14) | designer's plan, split 2026-12-16 | yes |

Order after item 2 is not fixed: Maryna decides what goes next.

## Optional, later

- Move Vercel to the GitHub account `marichrap-hue`, so a push to `main` deploys by itself.

## Designer's to-do (Maryna)

1. Dialog over the form and radio option — Figma «Design system» (blocks item 2).
2. Week view (item 3).
3. Error page, notifications, loading, amount display, calendar settings, mobile experience, favicon — when
   their turn comes.
