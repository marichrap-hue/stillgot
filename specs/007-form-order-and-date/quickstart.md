# Quickstart: check «Order and date in the new calendar form»

## Automatic checks

```bash
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run test:e2e
npm run build
```

Expected: everything passes.

## What the tests cover (spec → test)

| Spec | Check |
|---|---|
| US1 1–2, FR-001, FR-002 | two rows on desktop and mobile; Tab goes through the fields in the same order |
| US1 3, FR-009 | 75 and 10 give 750; the existing calculation tests pass unchanged |
| US1 4 | Sessions and Amount empty → the browser's hint is on Sessions |
| US1 5, FR-003 | Sessions and Amount 0 → one error, under Sessions |
| US2 1–2, FR-005 | fixed clock: Paid on shows that day and it is saved; also shortly after local midnight |
| US2 3–5, FR-006 | another date is saved; a cleared date is saved as no date, the badge has no date |
| FR-012, FR-013 | the cross clears and disappears, by mouse and keyboard; the calendar icon opens the picker; names in three languages |
| US2 6, FR-007 | changed and cleared dates stay after a look into another calendar |
| US2 7, FR-008 | the form after a created calendar holds today's date |
| Edge case, FR-007 | the clock moves to the next day: an untouched date follows after reopening the form and after returning to the tab; a changed or cleared one does not |
| US3, FR-004 | the dialog has the order of the form (compared with the form itself); focus on the first field |

## By eye

1. `npm run dev` → «+ New»: two rows, today's date in Paid on.
2. Price 80, Amount 750, leave the field → the dialog: price, sessions, amount.
3. Safari on Mac, by the designer, before release: the cross clears Paid on, the calendar icon opens the picker
   (research R6).

## Release

No database change: merge the pull request, then `npm run deploy`.
