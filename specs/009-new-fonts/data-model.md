# Data Model: New fonts

No data changes. The styles are defined in [spec.md](spec.md), FR-014. Old sizes become styles:

| Old size | Where | Style in code |
|---|---|---|
| `text-6xl md:text-8xl` | names, titles of screens | `type-display` |
| `text-4xl` | counters, Paid number | `type-headline` |
| `text-lg md:text-2xl` | month name | `type-title-large` |
| `text-xl` | collapsed curtain | `type-title-medium` |
| `text-2xl` | inputs and lists in forms | `type-body-large` |
| `text-lg` | time fields, «Paid» and date, rows, notes, result of an option | `type-body-large` |
| `text-base md:text-lg` | day number, «Month» | `type-body-large` |
| `text-lg` | black and red buttons | `type-body-medium` |
| `text-sm` | buttons and text of popups, notes in the days | `type-body-medium` |
| `text-sm` | share link | `type-body-large` |
| `text-xs` | text actions (Edit, Cancel, Keep, Keep as is, Stop sharing), small red «Yes» | `type-body-medium` |
| `text-xs` | labels, hints, errors, weekdays | `type-caption` |
