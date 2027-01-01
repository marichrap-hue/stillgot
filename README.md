# Stillgot

**Live:** https://stillgot.vercel.app

A tracker for prepaid session packs: how many sessions you paid for, how many have passed,
how many are planned and how many are left — so it is visible when the paid ones run out.

Design and product by Maryna Petrenko (UI/UX designer). Brutalist visual style:
black and white with warm grey, square corners (2px in buttons and fields), no shadows, black dividers.

## Features

- Sign up / log in / password reset by email
- Calendars as a horizontal "curtain" accordion — one per session pack, plus "All" once there are two or more
- New calendar: price per session, amount and number of sessions are calculated from each other;
  if the sessions don't divide evenly, a dialog asks which number to keep
- Month view that fits the screen: passed, planned and free days at a glance
- Click a day to schedule a session (optional time), several sessions per day, edit time or cancel
- Sessions turn from planned to passed by themselves once they are over
- Calendar settings: rename a calendar or delete it with its sessions
- Profile popover: change email or password, default currency, delete account
- Share a calendar by a view-only link; stop sharing at any time
- Friendly error messages
- Interface in English; Ukrainian and German are on the [roadmap](docs/roadmap.md)

## Stack

| Layer | Tools |
|---|---|
| UI | React 19, TypeScript (strict), Tailwind CSS 4, Pixelarticons, Inter |
| Build | Vite 8, oxlint, Node 24 |
| Tests | Vitest (logic, texts), Playwright (screens; Supabase answers mocked) |
| Checks | GitHub Actions: lint and Vitest on every pull request |
| Data and auth | Supabase: email + password auth, Postgres tables `packs` and `sessions` with row-level security — each user sees only their own data; view-only share links via an RPC |
| Hosting | Vercel |

## How it's built

Spec-driven development with [GitHub Spec Kit](https://github.com/github/spec-kit):

- [Constitution](.specify/memory/constitution.md) — the project's principles: design system only,
  one primary action per screen, WCAG 2.2 AA, three languages, privacy, zero budget, tests.
- [Specs](specs/) — one folder per feature: specification, plan, tasks.
- [Roadmap](docs/roadmap.md) — what is done, in progress and next.

## Design system

Colors, type, spacing, lines and components — [docs/design-system.md](docs/design-system.md).
Tokens live in `src/index.css` (`@theme`) and as variables in the Figma file «Design system».

## Project structure

```
src/
  App.tsx         calendars as curtains, month view, shared view-only page
  Curtains.tsx    horizontal accordion with sliding animation
  Auth.tsx        log in, sign up, password reset
  Field.tsx       every form field: text, password, date, time, list
  NewPack.tsx     new calendar form
  packNumbers.ts  rules of amount, sessions and price
  CheckNumbers.tsx    dialog «Sessions don't divide evenly»
  validateNewPack.ts  checks of the new calendar form
  Schedule.tsx    schedule, retime or cancel a session on a day
  sessionState.ts whether a session is passed or planned
  Share.tsx       share a calendar by a view-only link
  CalendarSettings.tsx  rename or delete a calendar
  Profile.tsx     profile popover: email, password, default currency, delete account
  MenuRow.tsx     rows of the profile and calendar settings popovers
  currencies.ts   currency list
  data.ts         types and Supabase queries
  errors.ts       friendly error texts; technical details go to the browser console only
  i18n.ts, locales/   interface texts in English, Ukrainian and German
supabase/migrations/   database schema, applied in order
tests/unit/      Vitest
tests/e2e/       Playwright
```

## Run locally

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and publishable key
npm run dev                  # http://localhost:3100
```

Tests:

```bash
npm test                     # Vitest
npx playwright install chromium   # once
npm run test:e2e             # Playwright, desktop and mobile
```

Database schema: run `supabase/migrations/*.sql` in order in the Supabase SQL Editor.

## Deploy

```bash
git push
npm run deploy   # builds locally and uploads the build to Vercel (vercel deploy --prebuilt --prod)
```
