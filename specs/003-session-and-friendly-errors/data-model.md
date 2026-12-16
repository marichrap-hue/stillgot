# Data model: Session and friendly errors

No data, rule or relationship changes. Only names change (spec FR-012, FR-013). Decisions: research
R4, R5.

## Session (database table `public.sessions`, formerly `public.lessons`)

One paid unit placed on a day; belongs to one calendar (pack) and one person.

| Field | Type | Rule | Change |
|---|---|---|---|
| id | uuid | primary key | none |
| user_id | uuid | owner; row-level security: only own rows | none |
| pack_id | uuid | calendar it belongs to; deleted with the calendar | none |
| date | date | required | none |
| status | text | `done` (passed) or `planned` | none |
| start_time | time | optional | none |
| end_time | time | optional; after start_time when both are set | constraint renamed `sessions_time_order` |
| created_at | timestamptz | set by the database | none |

Renamed objects (same content):

| Before | After |
|---|---|
| table `public.lessons` | `public.sessions` |
| index `lessons_pack_id_idx` | `sessions_pack_id_idx` |
| index `lessons_user_date_idx` | `sessions_user_date_idx` |
| check `lessons_time_order` | `sessions_time_order` |
| primary key `lessons_pkey` | `sessions_pkey` |
| foreign keys `lessons_user_id_fkey`, `lessons_pack_id_fkey` | `sessions_user_id_fkey`, `sessions_pack_id_fkey` |
| policy «lessons: own rows» | «sessions: own rows» |
| key `lessons` in the result of `get_shared_pack(token)` | key `sessions` |

The migration renames every constraint and index whose name starts with `lessons`, so it does not
depend on the exact names Postgres generated; the old-names query in quickstart.md «Release» confirms
none is left.

## Calendar (table `public.packs`) — unchanged

Its list of sessions is read through the relationship to `public.sessions`.

## In the app (`src/data.ts`)

| Before | After |
|---|---|
| `type LessonStatus` | `type SessionStatus` |
| `interface Lesson` | `interface Session` |
| `Pack.lessons` | `Pack.sessions` |
| `countLessons` | `countSessions` |
| `scheduleLessons` | `scheduleSessions` |
| `updateLessonTime` | `updateSessionTime` |
| `cancelLesson` | `cancelSession` |

## Translation entry (new, not stored in the database)

One text of the interface in three languages: a key (for example `errors.generic`) and a value in
`en.json`, `uk.json`, `de.json`. Rules: the same set of keys in all three files; no empty value; no
value contains «class» or «lesson». Full list of keys: [contracts/texts.md](contracts/texts.md).
