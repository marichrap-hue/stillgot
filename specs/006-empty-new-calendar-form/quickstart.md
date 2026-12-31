# Quickstart: check «New calendar form opens empty»

## Automatic checks

```bash
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run test:e2e         # includes tests/e2e/new-calendar-empty.spec.ts, desktop and mobile
npm run build
```

Expected: everything passes.

## What the tests cover (spec → test)

| Spec | Check |
|---|---|
| US1 1, FR-001, FR-006 | create with every field filled → the new calendar opens; «+ New» again → all fields empty |
| US1 2–3, FR-002 | created in UAH → the currency is the profile's default; EUR if none was chosen |
| US1 4, FR-003 | a failed attempt, then a successful one → no error in the next form |
| US1 5 | a second calendar is saved only with its own values |
| US2 1, FR-004 | half-filled form → another calendar → back: everything is there |
| US2 2–3, FR-004 | failed check and failed save: everything is there |
| US3 1, FR-005 | the closing form still holds its values |
| US3 2, FR-005 | «+ New» opened again in the middle of the animation → empty |
| Edge case, research R3 | the last calendar deleted → «+ New» opens by itself, empty |

US2 4 is covered by the existing `tests/e2e/sessions-divide.spec.ts`.

## By eye

`npm run dev` → create a calendar and watch «+ New» close: nothing disappears in it. Open «+ New»: empty.

## Release

No database change: merge the pull request, then `npm run deploy`.
