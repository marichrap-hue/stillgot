# Stillgot — notes for Claude

Personal web app by Maryna Petrenko (UI/UX designer): a tracker for prepaid sessions —
how many are used, planned and left, so it is visible when the paid ones run out.
The design is hers. Code is written with Claude. It is also her portfolio piece for recruiters:
keep code, docs and git history clean.

## Start here (new session or new Claude account)

1. Read, in this order: `.specify/memory/constitution.md` (rules) → `docs/roadmap.md` (status and
   what's next) → `docs/design-system.md` → the spec of the feature you work on (`specs/<NNN>-…/`).
2. Check the branch: `git status -sb`. `main` holds everything merged; each new feature gets its own branch.
3. Ask Maryna what she wants to do next; don't start a backlog item on your own.

## How to work with Maryna

- Answer in **Ukrainian**, in numbered points, in UX words rather than code words.
- Every question must stand on its own: where in the product, how it works now, the options, an
  example. Never ask «так?» about a fragment of an earlier message.
- Give instructions one step at a time: exactly what to click or paste.
- Never state something about the project you haven't checked; say «не перевіряв» instead.
- Take her words literally. Don't add, move or "improve" what she didn't ask for; if unclear — ask.
- Design decisions below are hers: don't change them without asking.
- Commit / push / deploy only when she says so.
- This is a **personal** project. Everything must stay **free**: no paid plans, no custom domain.
- Secrets (passwords, app passwords, API keys) she enters herself; never type them for her.

## How we work: Spec Kit

The project follows spec-driven development with GitHub Spec Kit (installed 2026-12-16, v1.5.1).

- Rules: `.specify/memory/constitution.md` — every spec, plan and change is checked against it.
- Each feature is a folder `specs/<NNN>-<name>/` with `spec.md`, later `plan.md` and `tasks.md`.
  Call specs by their name, not by number (she finds numbers meaningless):
  `001` = «Product description», `002` = «Amount, sessions and price», `003` = «Session and friendly
  errors», `004` = «Sessions pass automatically», `005` = «Rename and delete a calendar»,
  `006` = «New calendar form opens empty», `007` = «Order and date in the new calendar form»,
  `008` = «New colours in two levels», `009` = «New fonts», `010` = «Kit by the standards»,
  `011` = «Simple components», `012` = «Composed components».
- Flow per feature: `/speckit-specify` → `/speckit-clarify` → (design in Figma if needed) →
  `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze` → `/speckit-implement` → `/speckit-converge`.
  Maryna types the commands herself in a session opened in this folder; explain each step to her.
- Branches: one feature = one folder in `specs/` and one branch with the same name (`<NNN>-<name>`), from
  `main`. Documents and code go there together and are merged through one pull request; the branch is then
  finished. «Done» in the roadmap is set after the release, together with the next feature. The old shared
  branch for documents, `spec-kit`, is finished: don't use it.
- Setting up Spec Kit on a new computer: `brew install uv`, then `uv tool install specify-cli`.
  The commands themselves are already in the repo (`.claude/skills/speckit-*`).

## Stack

- Vite 8, React 19, TypeScript (strict), Tailwind CSS 4 (tokens in `src/index.css` `@theme`)
- Icons: Pixelarticons (`pixelarticons/react`). Fonts: Kibernetyk Mono and
  Fixel Display, Regular (npm packages `@fontsource/*`, served by the site itself)
- Supabase: email + password auth, Postgres tables `packs` and `sessions` with row-level security
  (everyone sees only their own rows), RPC `delete_my_account()` and `get_shared_pack(token)`
- Hosting: Vercel (Hobby). Node 24 (`engines` in `package.json`)
- Lint: oxlint. Tests: Vitest (`tests/unit`), Playwright (`tests/e2e`, desktop and mobile, Supabase answers
  mocked — never the real database)
- Texts: `src/locales/{en,uk,de}.json` through `t(key)` in `src/i18n.ts`; the site shows English until the
  three-languages feature. New or changed texts go there, never hard-coded (constitution VI)

## Where things live

| What | Where |
|---|---|
| Code | `~/Projects/Stillgot`, GitHub `marichrap-hue/stillgot` (public), branch `main` |
| Site | https://stillgot.vercel.app (Vercel) |
| Database and auth | Supabase |
| Auth emails | Sent via Gmail SMTP (Supabase → Authentication → SMTP) |
| Supabase keys | `.env.local` (not in git), template `.env.example` |
| Rules, plan, specs | `.specify/memory/constitution.md`, `docs/roadmap.md`, `specs/` |
| Design system | `docs/design-system.md`; in Figma — file «Design system» (variables + components) |
| Private notes (accounts, emails) | `CLAUDE.local.md` — only on Maryna's computer, not in git |
| Figma kit plugin | `figma-plugin/` — only on Maryna's Mac, not in git until the kit is finished |

## Set up on a new computer

1. Node 24 (`nvm install 24`), then `npm install`.
2. `cp .env.example .env.local` and fill in the Supabase URL and publishable key
   (Supabase → Project Settings → API). Never the secret / service-role key.
3. Copy `CLAUDE.local.md` from the old computer and set `git config user.email` to the email named there
   (see the deploy note below).
4. Deploying needs the Vercel CLI logged in (`npx vercel login`, she logs in).

## Commands

```bash
npm run dev                          # http://localhost:3100
npx tsc --noEmit -p tsconfig.app.json  # types
npm run lint                         # oxlint
npm test                             # Vitest
npm run test:e2e                     # Playwright (once: npx playwright install chromium)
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
| `src/Auth.tsx` | log in, sign up, reset and new password |
| `src/Field.tsx` | every field: `Field`, `PasswordField`, `DateField`, `TimeField`, `SelectField`; `Frame` — its box; `ErrorText` |
| `src/Button.tsx` | `Button`: the only button with a background, variants primary, secondary, danger; `IconButton`: an icon alone; `TextAction`: underlined text |
| `src/NewPack.tsx` | «+ New» form: wires the fields to `packNumbers.ts` and opens `CheckNumbers` |
| `src/packNumbers.ts` | the rules of amount, sessions and price (pure, unit-tested) |
| `src/CheckNumbers.tsx` | dialog «Sessions don't divide evenly» over the «+ New» form |
| `src/validateNewPack.ts` | `NUMBER_FIELDS` — the one order of price, sessions, amount for the form, the dialog and the checks; checks of the «+ New» form (errors E8–E12); the calendar name check is shared with Rename |
| `src/Schedule.tsx` | popover on a day: sessions of that day (edit time, cancel) and schedule one more |
| `src/Share.tsx` | share a calendar view-only by link |
| `src/Profile.tsx` | profile popover: email, password, default currency, delete account |
| `src/CalendarSettings.tsx` | the settings cog of a calendar: popover with rename and delete |
| `src/ViewMenu.tsx` | dropdown «Month» over the calendar: the view; Week is «Coming soon» |
| `src/months.ts` | short names of the months |
| `src/Popup.tsx` | `PopupHeader`: title and cross of every popup and the dialog |
| `src/MenuRow.tsx` | rows of the Profile and Calendar settings popovers |
| `src/data.ts` | types and Supabase reads/writes |
| `src/sessionState.ts` | whether a session is passed or planned, from its date and time; `localDay` — today by the device clock |
| `src/dayLines.ts` | how many sessions a day of the calendar shows, and «+3 more» for the rest |
| `src/errors.ts` | friendly errors: `friendlyError` (generic text, details to the console), `toFormError` (log in / sign up) |
| `src/i18n.ts`, `src/locales/` | `t(key)` and the texts in English, Ukrainian, German |
| `src/currencies.ts` | currency list |

## Design decisions (Maryna's — don't change without her)

- Brutalist style: black and white plus warm grey, square corners, no shadows, black 1px lines.
  Corner radius 2px in buttons, icon buttons, fields, Option and the Paid badge (2027-01-01), never in days of the calendar; other components are decided one by one in their review.
- Colours in two levels (spec «New colours in two levels»): palette and roles, `docs/design-system.md`.
  Screens use only roles; a background is set with `on-light` or `on-grey`, which also gives the look of a
  passed day and of an inactive button on it. Popups are always white.
- Type (spec «New fonts»): Kibernetyk Mono for names, titles of screens and large numbers, Fixel Display for all
  other text. Seven text styles, the same names in Figma and in the code (`type-display` … `type-caption`);
  screens use nothing else. Every input has one look (Body Large), every button the text Body Medium.
- Spacing (spec «Kit by the standards»): eight steps, each with a rule in `docs/design-system.md`, no exceptions.
  Every popup: padding 16, header 12, fields and button 24, a button and what stands next to it 16.
- Curtains: collapsed = vertical strip with the name on its side; open = full width.
  Order: «+ New» far left (white; grey while there are no calendars), «All» only from two calendars,
  then calendars by payment date, alternating grey / white starting with grey.
- Switching curtains: old content slides out, new slides in — no jumps, no blank screen.
- Calendar fits the screen with no scroll. Passed day — grey on a white curtain, white on
  a grey one; planned — black with white text.
- Texts are friendly, with humour (see «Voice and tone» in `docs/design-system.md`).
- The word for what is paid for is **session** (UK заняття, DE Einheit), everywhere: interface, code,
  database (table `sessions`).
- Server errors: one friendly text above the main button, never a red field; details only in the console.
- Amount, sessions and price (spec «Amount, sessions and price»): any two give the third when the
  person leaves the field; with all three filled, Sessions ↔ Price follow each other and Amount stays.
  Sessions are always whole: a fraction opens the dialog «Sessions don't divide evenly». A number the
  person typed is never overwritten.
- «+ New» form (spec «Order and date in the new calendar form»): Name; Price per session and Sessions in
  one row; Amount and Currency below; Paid on. The dialog always follows the order of the form. Paid on
  holds today's date; the person can change or clear it, and their choice is never replaced.
- Scheduling: one session at a time, no repeats; several per day allowed; no more than paid.
- A session is «Passed» once it is over (end time, else start time, else end of its day), «Planned»
  before that — by the device clock, worked out when shown (`src/sessionState.ts`), not stored.

## Next

See `docs/roadmap.md`: work in progress, agreed backlog and the designer's to-do.
