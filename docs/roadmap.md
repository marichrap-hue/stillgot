# Stillgot roadmap

What is done, what is in progress and what comes next. Updated 2026-12-16.
Every new feature goes through Spec Kit (see «How we work» in `CLAUDE.md`) and must follow
`.specify/memory/constitution.md`.

## In progress

### 1. Spec Kit adoption — branch `spec-kit`

- Done: Spec Kit installed; constitution v1.0.0; spec «Product description» (`specs/001-…`,
  today's behaviour plus the designer's review); spec «Amount, sessions and price» (`specs/002-…`).
- Next: push the branch and open a pull request into `main` («Adopt Spec Kit»). Only documents, no
  code changes.

### 2. Amount, sessions and price — `specs/002-new-calendar-calculation`

New rules linking Amount, Sessions and Price per session in the «+ New» form, and the «Check the
numbers» popup.

- Done: specify, clarify, designer review.
- **Waiting for design (Maryna):** a dialog over the form and a single-choice option (radio) in the
  Figma file «Design system». Constitution principle II: components first, then screens.
- Then: `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze` → `/speckit-implement` on a new
  branch `002-new-calendar-calculation` from `main` → `/speckit-converge` → pull request.
- First feature with tests (Vitest, Playwright) and translation files (EN / UK / DE).

## Next — agreed backlog

Each item becomes its own spec. «Design» means Maryna draws it first.

| # | Feature | Source | Design needed |
|---|---|---|---|
| 3 | Week view (the «Month» switcher) | agreed earlier | yes — mockup or a proposal to approve |
| 4 | «Class» → «session» across the product; new friendly error texts | designer review 2026-12-16 (spec 001) | no |
| 5 | Three languages EN / UK / DE; page language matches the interface | constitution VI, review note 8 | no |
| 6 | Show amount and currency to the owner | review note 2 | yes |
| 7 | «+ New» form opens empty after a calendar is created | review note 3 | no |
| 8 | Loading indicator: standard first, own design later | review note 6 | later |
| 9 | Notifications about success and failure of actions | review note 5 | yes |
| 10 | Error page for a broken share link | review note 4 | yes |
| 11 | Confirm before logging out | review note 7 | no |
| 12 | Planned sessions turn «Passed» once their date has passed | spec 001 clarifications (known defect) | no |
| 13 | A session with «To» but no «From» shows as «–11:00» | spec 001 clarifications (known defect) | no |
| 14 | Calendar settings (cog): rename, change amount / sessions / payment date, delete | agreed earlier | yes |
| 15 | Subscriptions with auto-renewal; totals per currency | agreed earlier | yes |
| 16 | Mobile design | agreed earlier | yes — from her mockup |
| 17 | Own favicon | cleanup 2026-12-16 | yes |
| 18 | Anonymous, cookieless visit counts (check Vercel free limits first) | constitution VII | no |
| 19 | Close constitution gaps in existing code: tests, keyboard use, WCAG AA | constitution, «Existing Code and Backlog» | no |

Order after item 2 is not fixed: Maryna decides what goes next.

## Not planned

- Reminders («N sessions left»): removed on 2026-12-16 — the product shows facts only.
- Separate client and coach roles: everyone creates calendars; a coach names them after clients.
- Paid plans or a custom domain.

## Optional, later

- Move Vercel to the GitHub account `marichrap-hue`, so a push to `main` deploys by itself.

## Designer's to-do (Maryna)

1. Dialog over the form and radio option — Figma «Design system» (blocks item 2).
2. Week view (item 3).
3. Error page, notifications, loading, amount display, calendar settings, mobile, favicon — when
   their turn comes.
