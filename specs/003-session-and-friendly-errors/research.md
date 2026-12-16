# Research: Session and friendly errors

Phase 0 of the plan. Every open technical question of the feature, with the decision taken.

## R1. Translation files: format and helper

- **Decision**: three flat JSON files `src/locales/en.json`, `src/locales/uk.json`,
  `src/locales/de.json` with dotted keys (`newCalendar.pricePerSession`, `errors.generic`, …) and a
  small helper `src/i18n.ts` exporting `t(key)`. The key type is derived from `en.json`, so a missing
  or misspelt key fails the type check. The language is fixed to English for now (FR-011); `t` reads
  `en.json` only. `uk.json` and `de.json` are loaded by tests, not by the running site.
- **Rationale**: no new runtime dependency, nothing to configure, zero budget. Flat JSON with dotted
  keys is the format the common libraries (i18next, FormatJS) read as is, so backlog item 5 can add a
  library and a language switch without rewriting the files.
- **Alternatives considered**: adding i18next / react-i18next now (rejected: a language switch,
  plurals and detection are item 5; adding the library now is scope creep); TypeScript objects instead
  of JSON (rejected: translators and other tools expect JSON).

## R2. Which texts go to translation files

- **Decision**: only the texts changed by this feature: the 7 labels of spec FR-002 and the 12 error
  groups of FR-004. Every other text stays where it is until item 5 (spec FR-011).
- **Rationale**: the designer's choice in clarification (option A, «texts of this feature»).

## R3. Friendly errors: one place that turns any failure into text

- **Decision**: a helper `src/errors.ts` with `friendlyError(err: unknown): string`. It writes the
  original error to `console.error` (FR-006) and returns `t('errors.generic')` («Something went
  wrong. Try again.»). Every place that today shows `e.message` / `error.message` (App load, shared
  page, New calendar save, Schedule, Edit / Cancel, Share, Profile × 4) calls it instead.
- Auth keeps its own mapping (`toFormError` in `src/Auth.tsx`): the three known server messages map
  to E1, E2, E3 as today, with the new texts; every other server error — including ones that mention
  «email» or «password» — becomes `{ field: 'form', message: friendlyError(err) }`, i.e. above the
  main button with no red field (spec FR-003, clarification Q3).
- Profile: the email and password forms keep E18 / E4 under the field, but a server error (E19)
  goes above «Change email» / «Save password» with no red field (spec FR-003). Each form keeps two
  separate states: a field error and a form error.
- **Rationale**: one rule, one place to test, no raw text can leak (FR-005).
- **Alternatives considered**: mapping specific Supabase error codes to specific friendly texts
  (rejected: the designer decided on one generic text; can be added later as its own feature).

## R4. Renaming in the database

- **Decision**: one new migration `supabase/migrations/<timestamp>_rename_lessons_to_sessions.sql`:
  - `alter table public.lessons rename to sessions` — data, ids, foreign keys and row-level security
    stay attached to the table, nothing is copied or deleted;
  - rename the indexes (`lessons_pack_id_idx` → `sessions_pack_id_idx`, `lessons_user_date_idx` →
    `sessions_user_date_idx`), the check constraint `lessons_time_order` → `sessions_time_order`,
    the policy «lessons: own rows» → «sessions: own rows», and the primary key / foreign key
    constraint names that Postgres generated from the old name;
  - `create or replace function public.get_shared_pack` so that it reads `public.sessions` and
    returns the list under the key `sessions` instead of `lessons`. Grants stay.
  - The whole file runs in one transaction: either everything is renamed or nothing.
- **Order of release** (spec assumption): (1) merge the pull request, (2) the designer runs the SQL in
  Supabase → SQL Editor, (3) `npm run deploy` straight after. Between (2) and (3), about a minute,
  the old site shows «Something went wrong»-style errors — accepted in the spec.
- **Check after the change**: a read-only SQL query in the quickstart that counts calendars and
  sessions before and after; the numbers must match (SC-007).
- **Alternatives considered**:
  - a temporary view `lessons` pointing to `sessions` for zero downtime (rejected: extra object and a
    second clean-up migration for a one-person product; the spec accepts a short gap);
  - copying data into a new table (rejected: risk of losing rows and share links, no benefit).
- **Name clash**: Supabase has its own `auth.sessions` (login sessions) in another schema; ours is
  `public.sessions`. No clash; the code always calls it through `supabase.from('sessions')`.

## R5. Renaming in the code and the docs

- **Decision**: in `src/`: `Lesson` → `Session`, `LessonStatus` → `SessionStatus`, `lessons` →
  `sessions`, `countLessons` → `countSessions`, `scheduleLessons` → `scheduleSessions`,
  `updateLessonTime` → `updateSessionTime`, `cancelLesson` → `cancelSession`, `ExistingClass` →
  `ExistingSession`, and comments. Docs: `README.md`, `CLAUDE.md` (stack, code map, the note «the
  code still says class»), `docs/design-system.md` (popover name), `docs/roadmap.md` (item 4 →
  done when merged), and spec «Amount, sessions and price» (FR-009).
- **What stays, on purpose** (spec FR-012 covers names of the paid unit only):
  - the programming words `class` / `className` and «Tailwind classes» in the design system;
  - migration files that were already run (they are history: editing them would not change the
    database and would make the history lie);
  - spec «Product description» (a record of 2026-12-16).
- **Check**: a test scans `src/` and `supabase/migrations/<new file>` for `lesson` / `class` used as
  a name of the paid unit (whole-word, case-insensitive, `className` and `class X extends`
  excluded).

## R6. Tests (first tests of the project)

- **Decision**: Vitest for logic, Playwright for screens (constitution IX).
  - Vitest: (a) every key of `en.json` exists in `uk.json` and `de.json` and is not empty; (b) no
    value in any locale contains «class» / «lesson»; (c) `friendlyError` returns the generic text and
    logs the original; (d) Auth error mapping: E1–E3 by message, everything else → form; (e) New
    calendar validation order and messages E8–E12 (validation moved into a pure function
    `validateNewPack` in `src/NewPack.tsx` so it can be tested without a browser); (f) the naming scan
    of R5.
  - Playwright on the local dev server with the Supabase network calls mocked (`page.route`), so no
    real account, no data and no cost: Log in errors E1, E2, generic above the button; New calendar
    labels and E10, E12; Schedule popover labels, E14 and generic; Cancel question; Profile warning
    and E18; shared page generic error. The fake signed-in state is a stored test session in
    `localStorage`.
- **Rationale**: free, runs locally, does not touch the real database.
- **Alternatives considered**: a real test account in Supabase (rejected: test data in the real
  project, needs a password, slower); React Testing Library component tests (rejected for now: one
  more set of tools; Playwright already covers screens).

## R7. German texts (informal «du», spec FR-010) — approved by the designer on 2026-12-16

| Key | English | German |
|---|---|---|
| Price per session | Price per session | Preis pro Einheit |
| Sessions | Sessions | Einheiten |
| Schedule session | Schedule session | Einheit planen |
| Cancel session? | Cancel session? | Einheit absagen? |
| All paid sessions are scheduled. | All paid sessions are scheduled. | Alle bezahlten Einheiten sind geplant. |
| Edit session | Edit session | Einheit bearbeiten |
| Delete account warning | All your calendars and sessions are deleted with the account. This can't be undone. | Alle deine Kalender und Einheiten werden mit dem Konto gelöscht. Das lässt sich nicht rückgängig machen. |
| E1 | Wrong email or password. | Falsche E-Mail oder falsches Passwort. |
| E2 | Oops, your email isn't confirmed yet. Check your inbox and confirm it. | Hoppla, deine E-Mail ist noch nicht bestätigt. Schau in dein Postfach und bestätige sie. |
| E3 | Looks like this email already has an account. Log in with it instead. | Für diese E-Mail gibt es schon ein Konto. Melde dich damit an. |
| E4 | Security needs a longer password. | Sicherheit braucht ein längeres Passwort. |
| E8 | What shall we call this calendar? | Wie soll dieser Kalender heißen? |
| E9 | Oh, trying to make a duplicate? This calendar already exists. | Oh, ein Duplikat? Diesen Kalender gibt es schon. |
| E10 | How much is one session? | Wie viel kostet eine Einheit? |
| E11 | How much did you pay for the pack? | Wie viel hast du für das Paket bezahlt? |
| E12 | Sessions must be a whole number — half a session won't count 🙂 | Einheiten müssen eine ganze Zahl sein — eine halbe Einheit zählt nicht 🙂 |
| E14 | Are you Benjamin Button, living backwards in time? Sorry, here time only moves forward. | Bist du Benjamin Button und lebst rückwärts in der Zeit? Sorry, hier läuft die Zeit nur vorwärts. |
| E18 | This is already your current email. To change it, enter a different one. | Das ist schon deine aktuelle E-Mail. Wenn du sie ändern willst, gib eine andere ein. |
| Generic | Something went wrong. Try again. | Etwas ist schiefgelaufen. Versuch es noch einmal. |

Ukrainian labels (approved on 2026-12-16): Ціна за заняття · Заняття · Запланувати заняття ·
Скасувати заняття? · Усі оплачені заняття заплановано. · Редагувати заняття · Усі ваші календарі та
заняття буде видалено разом з акаунтом. Цю дію не можна скасувати.

Both lists are now part of the spec tables (FR-002, FR-004).
