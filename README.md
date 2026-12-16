# Stillgot

**Live:** https://stillgot.vercel.app

A tracker for prepaid class packs: how many classes you paid for, how many have passed,
how many are planned, how many are left — and when it's time to buy the next pack.

Design and product by Maryna Petrenko (UI/UX designer). Brutalist visual style:
black and white with warm grey, no rounded corners or shadows, black dividers.

## Features

- Sign up / log in / password reset by email
- Calendars as a horizontal "curtain" accordion — one per class pack, plus "All" once there are two or more
- New calendar: price per class, amount and number of classes are calculated from each other
- Month view that fits the screen: passed, planned and free days at a glance
- Click a day to schedule a class (optional time), several classes per day, edit time or cancel
- Profile popover: change email or password, default currency, delete account
- Share a calendar by a view-only link; stop sharing at any time

## Stack

| Layer | Tools |
|---|---|
| UI | React 19, TypeScript (strict), Tailwind CSS 4, Pixelarticons, Inter |
| Build | Vite 8, oxlint, Node 24 |
| Data and auth | Supabase: email + password auth, Postgres tables `packs` and `lessons` with row-level security — each user sees only their own data; view-only share links via an RPC |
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
  Auth.tsx        log in, sign up, password reset; shared form fields
  NewPack.tsx     new calendar form (price, amount and classes calculate each other)
  Schedule.tsx    schedule, retime or cancel a class on a day
  Share.tsx       share a calendar by a view-only link
  Profile.tsx     profile popover: email, password, default currency, delete account
  data.ts         types and Supabase queries
supabase/migrations/   database schema, applied in order
```

## Run locally

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and publishable key
npm run dev                  # http://localhost:3100
```

Database schema: run `supabase/migrations/*.sql` in order in the Supabase SQL Editor.

## Deploy

```bash
git push
npm run deploy   # builds locally and uploads the build to Vercel (vercel deploy --prebuilt --prod)
```
