# Contract: interface texts in translation files

Files: `src/locales/en.json`, `src/locales/uk.json`, `src/locales/de.json`. Flat JSON, dotted keys.
All three files have exactly these keys. Values: the tables of spec FR-002 and FR-004 (English,
Ukrainian, German; approved 2026-12-16). Where each text appears: spec «Product description», tables
«Error messages» and «Other interface texts», with the exception of spec FR-003.

| Key | Where | Spec |
|---|---|---|
| `newCalendar.pricePerSession` | New calendar, field label | FR-002 |
| `newCalendar.sessions` | New calendar, field label | FR-002 |
| `schedule.scheduleSession` | Schedule popover, main button | FR-002 |
| `schedule.cancelSessionQuestion` | Schedule popover, cancel question | FR-002 |
| `schedule.allScheduled` | Schedule popover, no free sessions | FR-002 |
| `grid.editSession` | Month grid, pencil icon label | FR-002 |
| `profile.deleteWarning` | Profile, delete account | FR-002 |
| `errors.wrongCredentials` | E1 | FR-004 |
| `errors.emailNotConfirmed` | E2 | FR-004 |
| `errors.emailTaken` | E3 | FR-004 |
| `errors.passwordTooShort` | E4 | FR-004 |
| `errors.calendarNameMissing` | E8 | FR-004 |
| `errors.calendarNameTaken` | E9 | FR-004 |
| `errors.priceMissing` | E10 | FR-004 |
| `errors.amountMissing` | E11 | FR-004 |
| `errors.sessionsNotWhole` | E12 | FR-004 |
| `errors.timeBackwards` | E14 | FR-004 |
| `errors.sameEmail` | E18 | FR-004 |
| `errors.generic` | E5–E7, E13, E15–E17, E19–E23 | FR-004 |

Rules checked by tests:

1. Same keys in all three files, none empty.
2. No value in any file contains «class» or «lesson» (any case).
3. The values in all three files equal the spec texts word for word.
4. The running interface uses `en.json` only (no language switch until backlog item 5).
