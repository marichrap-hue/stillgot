# Quickstart: check «Session and friendly errors»

How to prove the feature works. Texts: [contracts/texts.md](contracts/texts.md). Database:
[data-model.md](data-model.md).

## Before writing the migration (once)

1. Supabase → SQL Editor, run this read-only query to see the real constraint and index names of the
   table, so the migration renames exactly those:

   ```sql
   select conname from pg_constraint where conrelid = 'public.lessons'::regclass;
   select indexname from pg_indexes where schemaname = 'public' and tablename = 'lessons';
   ```

## Local checks (on the feature branch)

```bash
npx tsc --noEmit -p tsconfig.app.json   # types: also catches a misspelt text key
npm run lint
npm test                                # Vitest: texts, errors, validation, naming scan
npm run test:e2e                        # Playwright: screens, Supabase calls mocked
npm run build
```

Expected: all pass.

## Walk-through by eye (npm run dev → http://localhost:3100)

| Do | Expect |
|---|---|
| Open «+ New» | «Price per session», «Sessions» |
| Create with price empty | «How much is one session?» under Price per session |
| Price 75, amount 700 | «Sessions must be a whole number — half a session won't count 🙂» under Sessions |
| Click a day | «Schedule session»; From 18:00, To 17:00 → Benjamin Button text, button disabled |
| Cancel a session | «Cancel session?» |
| Calendar with all sessions placed, click a day | «All paid sessions are scheduled.» |
| Profile → Delete account | «All your calendars and sessions are deleted…» |
| Profile → Change email to the current one | «This is already your current email. To change it, enter a different one.» |
| Log out; log in with a wrong password | «Wrong email or password.» |
| Turn off the network (browser DevTools → Offline), press «Schedule session» | «Something went wrong. Try again.» above the button; the real error in the console |
| Open `/?view=not-a-link` | «Something went wrong. Try again.» top left |

## Release (after the pull request is merged)

1. Supabase → SQL Editor: count before.

   ```sql
   select (select count(*) from public.packs) as calendars,
          (select count(*) from public.lessons) as sessions,
          (select count(*) from public.packs where share_token is not null) as shared;
   ```

2. Run the new migration file (paste its whole text, press Run).
3. Straight after: `npm run deploy`.
4. Count after (same query with `public.sessions`): the three numbers must equal step 1.
   Then check that no old name is left (expect no rows):

   ```sql
   select 'table' as kind, table_name as name from information_schema.tables
     where table_schema = 'public' and table_name like '%lesson%'
   union all
   select 'constraint', conname from pg_constraint
     where connamespace = 'public'::regnamespace and conname like '%lesson%'
   union all
   select 'index', indexname from pg_indexes
     where schemaname = 'public' and indexname like '%lesson%'
   union all
   select 'policy', policyname from pg_policies
     where schemaname = 'public' and policyname like '%lesson%'
   union all
   select 'function', p.proname from pg_proc p
     where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
       and pg_get_functiondef(p.oid) like '%lesson%';
   ```
5. Open the site: calendars, counters and days look as before; open one existing share link.
