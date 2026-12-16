# Data model: Amount, sessions and price

No table changes. `packs` keeps `total` (Sessions) and `amount`; Price per session is not saved.

## Form numbers (in the «+ New» form, not saved as such)

| Field | Rule |
|---|---|
| `Form.amount` | number > 0; shown with at most 2 decimals, no trailing zeros; saved as `packs.amount` |
| `Form.price` | number > 0; may be fractional; shown with at most 2 decimals, no trailing zeros; not saved |
| `Form.sessions` | whole number ≥ 1; never holds a calculated fraction; saved as `packs.total` |
| `Form.filledFirst` | `amount` / `price` / `sessions` / none — the first field typed into since the form opened or the popup closed |
| `Form.calculated` | which field holds a calculated value, or none |

Decimal comma reads as a dot. An empty or non-number field counts as «not filled».

## Rules as changes (research R1, R2)

```text
two filled, third empty   ─leave field─▶ third = A÷S, S×P or A÷P          (FR-001)
                                         A÷P not whole ─▶ popup              (FR-006)
all three, Sessions changed ─leave─▶ Price = A÷S, Amount stays              (FR-002)
all three, Price changed    ─leave─▶ Sessions = A÷P, Amount stays           (FR-003; fraction → popup)
all three, Amount changed   ─leave─▶ Sessions = A÷P, Price stays            (FR-004; fraction → popup)
a typed field emptied       ─▶ the calculated field is emptied too
```

## Popup (`CheckNumbers`)

| Field | Rule |
|---|---|
| `Popup.amount`, `Popup.price` | prefilled with the form's values; editable; > 0, else E11 / E10 under the input |
| `Popup.sessions` | prefilled with A÷P rounded to nearest, half up, at least 1; editable; whole ≥ 1, else E12 |
| `Popup.choice` | `keepAmount` (selected on open) or `keepPrice` |
| `Popup.exact` | A÷P at opening, at most 3 decimals — shown in the question with the rounded number |

```text
open ─inputs change─▶ results recalculated (FR-009)
     ─an input invalid─▶ results «—», Apply disabled
     ─S×P = A─▶ no choice shown; Apply takes the numbers as they are
     ─Apply, keepAmount─▶ form: Amount A, Sessions S, Price A÷S
     ─Apply, keepPrice ─▶ form: Price P, Sessions S, Amount S×P
     ─Close / Esc──────▶ form: only Form.filledFirst keeps its value, the other two empty (FR-011)
any close ─▶ focus back to the form field the person left
```
