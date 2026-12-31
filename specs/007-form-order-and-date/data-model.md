# Data model: Order and date in the new calendar form

No table changes.

| Field | Rule |
|---|---|
| `packs.paid_on` | date, optional; empty = not paid yet / not given. Unchanged |

## Order of the number fields

| Place | Order |
|---|---|
| Form, on screen and by Tab | Name → **price → sessions → amount** → Currency → Paid on |
| Dialog «Sessions don't divide evenly» | **price → sessions → amount** |
| Checks on «Create calendar» | name → **price → sessions → amount** |

The bold part is one shared list.

## Life of the payment date in the form

| State | Shown | Saved | What happens next |
|---|---|---|---|
| Not touched | the current day | the date on the screen | the person edits → Changed or Cleared |
| Changed | the person's date | the same date | stays until a calendar is created |
| Cleared | empty | no date | stays until a calendar is created |

- Calendar created → the next form is «Not touched».
- Reloading the page or logging out → «Not touched».
