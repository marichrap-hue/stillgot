# Stillgot roadmap

What is done, what is in progress and what comes next. Updated 2027-01-01.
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
- 2026-12-16 — 14. Calendar settings, required (`specs/005-rename-delete-calendar`): the settings cog
  of a calendar renames it or deletes it with its sessions and share link; «All» has no cog
  ([pull request #10](https://github.com/marichrap-hue/stillgot/pull/10)); released and checked on
  the live site the same day. Extended settings stay in the backlog as item 20.
- 2026-12-16 — 2. Amount, sessions and price (`specs/002-new-calendar-calculation`): in «+ New» any
  two numbers give the third when the person leaves the field; Amount never changes by itself; a
  fractional number of sessions opens the dialog «Sessions don't divide evenly» (keep the amount or
  the price) ([pull request #13](https://github.com/marichrap-hue/stillgot/pull/13), field order fix
  [pull request #14](https://github.com/marichrap-hue/stillgot/pull/14)); released and checked on the
  live site the same day.
- 2026-12-31 — 7. New calendar form opens empty (`specs/006-empty-new-calendar-form`): after a calendar
  is created, «+ New» opens empty with the profile's currency; without a created calendar nothing typed
  is lost ([pull request #20](https://github.com/marichrap-hue/stillgot/pull/20)); released and checked
  on the live site the same day.
- 2026-12-31 — 22. Order and date in the new calendar form (`specs/007-form-order-and-date`): Price per
  session and Sessions in one row, Amount and Currency below, the dialog in the same order; Paid on holds
  today's date, with a cross to clear it and a calendar icon
  ([pull request #22](https://github.com/marichrap-hue/stillgot/pull/22)); released and checked on the
  live site the same day.
- 2027-01-01 — 25. New colours in two levels (`specs/008-colour-roles`): a palette and roles with the same
  names in the design system and in the code; screens use only roles; a passed day and an inactive button
  are seen on both backgrounds ([pull request #25](https://github.com/marichrap-hue/stillgot/pull/25));
  released and checked on the live site the same day.
- 2027-01-01 — 26. New fonts (`specs/009-new-fonts`): Kibernetyk Mono for names and large numbers, Fixel Display
  for all other text; seven text styles, one look for every input, text 14 in every button
  ([pull request #27](https://github.com/marichrap-hue/stillgot/pull/27)); released the same day.

## In progress

- 27. Kit by the standards (`specs/010-kit-standards`): one rule of spacing for all popups, no exceptions; a
  description for every spacing step in Figma and in the document; the components the kit does not describe yet;
  a check that Figma, the document and the product say the same; cleanup. Designer's request 2027-01-01.
  Released 2027-01-01: spacing, buttons, icon buttons and fields
  ([pull request #28](https://github.com/marichrap-hue/stillgot/pull/28)). Second part
  (`specs/011-simple-components`): Option, Paid badge, Counter, Day with «+3 more»;
  released 2027-01-01 ([pull request #29](https://github.com/marichrap-hue/stillgot/pull/29)). Third part, in progress
  (`specs/012-composed-components`): Calendar header with the dropdown of views, List item, the short
  month on the phone. Left, in the next branches: Popover and Dialog, the curtain (the designer is going to change it); the check and cleanup of the Figma file.
  «Calendar without a payment» (item 23) waits until it is done.

## Next — agreed backlog

Each item becomes its own spec. «Design» means Maryna draws it first.

| # | Feature | Source | Design needed |
|---|---|---|---|
| 23 | Calendar without a payment. «Create calendar» without the amount and the number of sessions opens a dialog «the payment amount and the number of sessions are not filled in»: fill them in (back to the form, everything typed stays) or create the calendar without a payment. Payment details can be added later, also when the paid sessions run out. Scheduling with no paid sessions left opens a dialog «no paid sessions» with «add payment details». The database must accept a calendar without a number of sessions | designer's review of the spec «Order and date in the new calendar form», 2026-12-31 | yes — both dialogs, adding a payment, the calendar without a payment (now the black «10 Paid» badge) |
| 9 | Notifications about success and failure of actions | review note 5 | yes |
| 8 | Loading indicator: standard first, own design later | review note 6 | later |
| 11 | Confirm before logging out | review note 7 | no |
| 6 | Show amount and currency to the owner | review note 2 | yes |
| 10 | Error page for a broken share link | review note 4 | yes |
| 13 | A session with «To» but no «From» shows as «–11:00» | spec 001 clarifications (known defect) | no |
| 15 | Improve the mobile experience. Decided 2026-12-16 (phone only, desktop stays): share and settings icons in their own row on the right, above the calendar name; «+ New» form — the fields one under another, in the order of the form; the day, Share and Profile popovers centred on a dimmed background. Decided 2027-01-01: the pattern of collapsed calendars (horizontal strips) changes on the phone — every calendar makes the days lower, so a day has less room for its sessions; the new pattern is not chosen yet | designer's plan, review of item 4 | yes — dimmed background first goes into the Figma «Design system» |
| 18 | Close constitution gaps in existing code: tests, keyboard use, WCAG AA | constitution, «Existing Code and Backlog» | no |
| 16 | Own favicon | cleanup 2026-12-16 | yes |
| 3 | Week view (the «Month» switcher) | designer's plan | yes — mockup or a proposal to approve |
| 5 | Three languages EN / UK / DE; page language matches the interface | constitution VI, review note 8 | no |
| 17 | Anonymous, cookieless visit counts (check Vercel free limits first) | constitution VII | no |
| 19 | Subscriptions with auto-renewal; totals per currency (distant future) | designer's plan | yes |
| 20 | Calendar settings, extended: change amount, sessions, price per session, currency, payment date (the required part is item 14) | designer's plan, split 2026-12-16 | yes |
| 21 | Default currency at sign-up: a new user is offered to set it now or later, and chooses | designer's request 2026-12-31 | yes |
| 24 | Payment date on the black badge with the month in letters: «31 Dec 2026» instead of «31.12.26», so day and month are not mixed up; the date in the day popover stays. First check that it fits the badge on the phone. The date format goes into the design system; with three languages (item 5) month and order follow the language of the site | designer's request 2026-12-31, after Apple's guidance on dates | no — only the date on the badge in Figma |
| 28 | Profile and Calendar settings, a new flow. The list with forms that unfold inside it is a wrong pattern and goes away. Every action gets a component of its own, made only for it — a person who changes the password is not distracted by changing the email | designer's review of the kit, 2027-01-02 | yes — the new flow |

Order set by Maryna on 2026-12-16 (item 23 put first on 2026-12-31): top to bottom, the next item is the
first row.

## Optional, later

- Move Vercel to the GitHub account `marichrap-hue`, so a push to `main` deploys by itself.

## Designer's to-do (Maryna)

1. Week view (item 3).
2. Error page, notifications, loading, amount display, calendar settings, mobile experience, favicon — when
   their turn comes.
