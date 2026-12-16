# Contract: shared calendar `get_shared_pack(token uuid)`

The only database function whose answer changes. Used by the view-only page (`?view=<token>`),
without logging in. Who may call it and what it reveals stay the same: one calendar, read only, no
amount and no currency.

## Answer before

```json
{ "id": "…", "name": "Yoga", "total": 10, "paid_on": "2026-12-01",
  "lessons": [ { "id": "…", "date": "2026-12-03", "status": "done", "start_time": "18:00:00", "end_time": null } ] }
```

## Answer after

```json
{ "id": "…", "name": "Yoga", "total": 10, "paid_on": "2026-12-01",
  "sessions": [ { "id": "…", "date": "2026-12-03", "status": "done", "start_time": "18:00:00", "end_time": null } ] }
```

Only the key `lessons` becomes `sessions`; the fields inside are the same. A token that is unknown or
switched off still returns `null`; a malformed token still returns an error, which the page now shows
as «Something went wrong. Try again.» (E23).

The site must be deployed right after the database change, because the old site reads `lessons`
and the new site reads `sessions` (research R4).
