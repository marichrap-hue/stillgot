# Quickstart: check «Sessions pass automatically»

## Automatic checks

```bash
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test                 # includes tests/unit/session-state.test.ts
npm run test:e2e         # includes tests/e2e/session-state.spec.ts, desktop and mobile
npm run build
```

Expected: everything passes. The screen tests run with a fixed browser clock, so they give the
same result on any day.

## What the tests cover (spec → test)

| Spec | Check |
|---|---|
| US1 1–3, FR-001, FR-008 | session stored as `planned` on a past date → Passed in counters, grey day, «Passed» label, day popover |
| US1 4–7, FR-002 | today «10:00–11:00» at 10:30 → Planned, at 11:00 → Passed; «10:00»; «–11:00»; no time → Planned until midnight |
| US1 8 | today grey once all its sessions are over; black while one is still ahead |
| US2, FR-004 | «All» sums and shared page show the same states |
| Clarifications | schedule today at a past time → Passed; edit a passed time to later today → Planned |
| Edge case «page left open» | move the clock past 11:00, return to the page → Passed without reload |
| FR-006 | Passed + Planned + Not scheduled = paid in every case |

## Release

No database change: merge the pull request, then `npm run deploy`. On the live site, check that
the sessions planned on past dates now count in Passed and their days are grey.
