# Data model: Rename and delete a calendar

No table changes.

## Calendar (table `packs`)

| Field | Rename | Delete |
|---|---|---|
| `name` | replaced by the checked new name: trimmed, not empty (E8), not equal to another calendar of the person in any case (E9) | removed with the row |
| `total`, `amount`, `currency`, `paid_on`, `created_at` | unchanged | removed with the row |
| `share_token` | unchanged — the link keeps working and shows the new name | removed with the row — the link shows «This link no longer works.» |
| `user_id` | unchanged; only the owner can change the row («packs: own rows») | only the owner can delete the row |

## Session (table `sessions`)

| Rename | Delete |
|---|---|
| unchanged | every session of the calendar is removed (`pack_id … on delete cascade`) |

## Popover state

```text
closed ─cog─▶ open (no row) ─Rename─▶ rename: field ─Save name─▶ busy ─▶ saved note │ error
                         └─Delete calendar─▶ warning ─Delete calendar─▶ confirm
                                              confirm ─Cancel─▶ warning
                                              confirm ─Delete for good─▶ busy ─▶ closed (calendar gone) │ error
any state ─Esc / Close / click outside─▶ closed (nothing deleted)
```
