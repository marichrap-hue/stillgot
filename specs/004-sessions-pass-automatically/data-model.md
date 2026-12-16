# Data model: Sessions pass automatically

No table changes. The database is the same as after «Session and friendly errors».

## Session (table `sessions`)

| Field | Stored | Used by this feature |
|---|---|---|
| `date` | yes | yes — the day of the session |
| `start_time` | yes, optional | yes — the moment the session is over when there is no end time |
| `end_time` | yes, optional | yes — the moment the session is over |
| `status` | yes (`done` / `planned`) | no longer read by the interface; still written on scheduling (research R2) |

## Session state (worked out, not stored)

`Session.status` in the app = `sessionStatus(session, now)`:

```text
over at  = date + end_time        if there is an end time
         = date + start_time      else, if there is a start time
         = next day 00:00         else
status   = done (Passed)          if now ≥ over at
         = planned (Planned)      otherwise
now      = the device clock (date and time)
```

Consequences (spec Edge Cases):

- any day before today → always `done`; any day after today → always `planned`;
- today: depends on the time; without a time `planned` until midnight;
- the state follows edits of the time; there is no third state.

## Counters (unchanged formula)

Passed = sessions with state `done`; Planned = state `planned`; Not scheduled =
max(paid − Passed − Planned, 0). In «All» each counter is the sum over all calendars.
