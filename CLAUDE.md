# Stillgot — notes for Claude

Personal web app by Maryna Petrenko (UI/UX designer): a tracker for prepaid class packs —
how many classes are paid, passed, planned and left, and when to buy the next pack.
The design is hers. Code is written with Claude.

## How to work with Maryna

- Answer in **Ukrainian**, in numbered points, in UX words rather than code words.
- Take her words literally. Don't add, move or "improve" what she didn't ask for; if unclear — ask.
- Design decisions below are hers: don't change them without asking.
- Commit / push / deploy only when she says so.
- This is a **personal** project: nothing from her work (Zentax, D2) and never her work email.
  Everything must stay **free**: no paid plans, no custom domain.

## Stack

- Vite 8, React 19, TypeScript (strict), Tailwind CSS 4 (tokens in `src/index.css` `@theme`)
- Icons: Pixelarticons (`pixelarticons/react`). Font: Inter Regular (Google Fonts)
- Supabase: email + password auth, Postgres tables `packs` and `lessons` with row-level security
  (everyone sees only their own rows), RPC `delete_my_account()` and `get_shared_pack(token)`
- Hosting: Vercel (Hobby). Node 24 (`engines` in `package.json`)
- Lint: oxlint. No test runner.

## Where things live

| What | Where |
|---|---|
| Code | `~/Projects/Stillgot`, GitHub `marichrap-hue/stillgot` (public), branch `main` |
| Site | https://stillgot.vercel.app — Vercel account `petrenkomarryna-del` |
| Database and auth | Supabase project `zwpcsbnzleygcobvobvq` (account `petrenkomarryna-del`) |
| Auth emails | Sent from `stillgotcheck@gmail.com` via Gmail SMTP (Supabase → Authentication → SMTP) |
| Supabase keys | `.env.local` (not in git), template `.env.example` |
| Design system | `docs/design-system.md`; in Figma — file «Design system» (variables + components) |
| Figma kit plugin | `figma-plugin/` (local, not in git until the kit is finished) |

## Commands

```bash
npm run dev                          # http://localhost:3100
npx tsc --noEmit -p tsconfig.app.json  # types
npm run lint                         # oxlint
npm run deploy                       # build locally and upload to Vercel (after git push)
```

- Vercel is **not** connected to GitHub (different accounts): a push does not deploy, `npm run deploy` does.
- Git email in this repo is her personal one (local `git config user.email`). With any other email
  Vercel Hobby blocks the deploy («commit email could not be matched»).
- Database changes: a new SQL file in `supabase/migrations/` (`YYYYMMDDHHMMSS_name.sql`), run by hand
  in Supabase → SQL Editor. Never use the service-role / secret key.

## Code map

| File | What |
|---|---|
| `src/App.tsx` | session, curtains of calendars, top bar, month calendar, shared view (`?view=<token>`) |
| `src/Curtains.tsx` | horizontal accordion («curtains») with sliding animation |
| `src/Auth.tsx` | log in, sign up, reset and new password; shared `Field`, `SubmitButton`, `ErrorText` |
| `src/NewPack.tsx` | «+ New» form: price per class, amount and classes calculate each other |
| `src/Schedule.tsx` | popover on a day: classes of that day (edit time, cancel) and schedule one more |
| `src/Share.tsx` | share a calendar view-only by link |
| `src/Profile.tsx` | profile popover: email, password, default currency, delete account |
| `src/data.ts` | types and Supabase reads/writes |
| `src/currencies.ts` | currency list |

## Design decisions (Maryna's — don't change without her)

- Brutalist style: black and white plus warm grey, no rounded corners, no shadows, black 1px lines.
- Curtains: collapsed = vertical strip with the name on its side; open = full width.
  Order: «+ New» far left (white; grey while there are no calendars), «All» only from two calendars,
  then calendars by payment date, alternating grey / white starting with grey.
- Switching curtains: old content slides out, new slides in — no jumps, no blank screen.
- Calendar fits the screen with no scroll. Passed day — warm grey fill; planned — black with white text.
- Errors — red, under their own field.
- Price per class is never changed automatically; if it wasn't typed, it follows amount ÷ classes.
- Scheduling: one class at a time, no repeats; several classes per day allowed.

## Next (agreed)

1. Week view (the «Month» switcher).
2. Calendar settings (cog): rename, change amount / classes / payment date, delete.
3. Reminders: N classes or N days left — in-app, email (with consent), browser notifications.
4. Subscriptions with auto-renewal; totals per currency.
5. Mobile design (from her mockup).
6. Own favicon (still the default Vite one).
