# Quickstart: check «Amount, sessions and price»

## Automatic checks

```bash
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test                 # incl. pack-numbers, i18n and locales tests
npm run test:e2e         # incl. sessions-divide.spec.ts, desktop and mobile
npm run build
```

## What the tests cover (spec → test)

| Spec | Check |
|---|---|
| US1, FR-001, FR-005 | 750 + 10 → 75; 750 + 7 → 107.14, no popup; 75 + 10 → 750; 750 + 75 → 10 |
| US2, FR-002–FR-004 | Sessions 12 → Price 62.5; Price 50 → Sessions 15; Amount 900 → Sessions 12; Amount 800 → popup |
| US3, FR-006–FR-011 | popup on leaving the field, question with 9.375 and 9; options follow inputs; Apply with each choice; Close / Esc keep only the first field |
| US4, FR-012 | focus moves into the dialog, Tab stays inside, Esc = Close, focus returns, arrow keys switch the choice |
| Edge cases | exact division; 1000 / 3; rounding half up and to at least 1; matching numbers (no choice); invalid popup input (results «—», Apply disabled); fraction typed into Sessions → E12 on «Create calendar»; clearing a field; decimal comma |
| FR-013, SC-005 | every new text in EN / UK / DE equals the spec table |
| FR-016 | existing form tests still pass; the saved calendar has the same fields |

## Release

No database change: merge the pull request, then `npm run deploy`. On the live site: create a test
calendar with 750 and 80 → «Sessions don't divide evenly» → «Keep amount» → Apply → 750 / 9 / 83.33 → Create;
then delete it from its settings.
