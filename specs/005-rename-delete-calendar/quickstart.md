# Quickstart: check «Rename and delete a calendar»

## Automatic checks

```bash
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test                 # incl. calendar-name and locales tests
npm run test:e2e         # incl. calendar-settings.spec.ts, desktop and mobile
npm run build
```

## What the tests cover (spec → test)

| Spec | Check |
|---|---|
| US1 1–3, FR-001–003, FR-005 | cog opens «Calendar settings» with two rows; rename updates heading and strip; PATCH sends only `name` |
| US1 4 | shared calendar keeps its link after rename (no change to `share_token`) |
| US1 5–7, FR-004 | E8 for spaces, E9 for another calendar's name in any case; own name with new case is saved |
| US1 8, US2 8, FR-010 | server error → «Something went wrong. Try again.» above the button, field not red |
| US2 1–4, FR-006 | nothing deleted before «Delete for good»; «Cancel» goes back; Esc closes, nothing deleted |
| US2 4–6, FR-007–008 | after delete: curtain gone, «All» gone with one calendar left, «+ New» open when none left |
| Clarifications | «All» has no cog |
| FR-011, SC-005 | every new text in EN / UK / DE equals the spec table |
| SC-006 | popover fits the phone screen; calendar has no scroll |

## Release

No database change: merge the pull request, then `npm run deploy`. On the live site: rename a
calendar and back; create a test calendar, share it, delete it, open its link — «This link no
longer works.».
