# Research: Rename and delete a calendar

## R1. Which design-system parts build the popover

- **Decision**: the Profile popover pattern. Header: title «Calendar settings» + Close icon. Rows
  under black lines with a chevron (`MenuRow`, moved from `src/Profile.tsx` to `src/MenuRow.tsx`);
  one row open at a time. Rename row: Field «Name» + black Button «Save name» + grey note «Name
  saved.». Delete row: warning text, black Button «Delete calendar», then the red destructive button
  «Delete for good» and text action «Cancel». The Close icon's label is `calendarSettings.close`.
  «Delete account» in Profile gets the same black Button for its first step (designer, 2026-12-16).
  Only one row is open at a time, so each open row has one primary button (constitution III).
- **Rationale**: every part is already in `docs/design-system.md` (Popover, Field, Button, text
  actions, `error` colour for destructive confirm); constitution II needs no new component.
- **Alternatives considered**: a separate dialog in the middle of the screen (would be a new
  component — mobile popovers on a dimmed background are planned in roadmap item 15, not here).

## R2. Database

- **Decision**: no migration. Rename = `update packs set name … where id = …`; delete =
  `delete from packs where id = …`.
- **Rationale**: the policy «packs: own rows» (`for all`, `auth.uid() = user_id`) already allows
  update and delete of one's own rows only; `sessions.pack_id` is `on delete cascade`, so sessions go
  with the calendar; `share_token` is a column of `packs`, so the link goes too and
  `get_shared_pack` returns null. `name` has a not-empty check in the database; there is no unique
  rule, so E9 stays an app check, as in «+ New».
- **Alternatives considered**: a database function for delete (not needed: the cascade already
  exists).

## R3. Name check

- **Decision**: export the name part of `validateNewPack` as `checkCalendarName(name, otherNames)`
  returning the trimmed name or the E8 / E9 message; «+ New» and Rename both use it. For Rename,
  `otherNames` are the names of the person's other calendars, so the calendar's own name (any case)
  is not a duplicate.
- **Rationale**: one rule, same texts, tested once.

## R4. After delete

- **Decision**: after a successful delete the popover closes and `Calendars` reloads (as after every
  change). The open curtain then falls back as today: the last calendar, or «+ New» when none are
  left; «All» shows only from two calendars (existing `toCurtains`).
- **Rationale**: the existing fallback already gives the behaviour the spec asks for (FR-008).

## R5. «All» and the old «Coming soon»

- **Decision**: `MonthCalendar` shows the cog only for a single calendar (`sharePack` set), like the
  Share icon. `ComingSoon` in `App.tsx` was used only by the cog, so it is removed. The design
  system keeps its Tooltip entry, marked as not used at the moment.
- **Rationale**: dead code is not kept; the designer decides later if the tooltip returns.

## R6. Texts and their test

- **Decision**: new keys `calendarSettings.title`, `.close`, `.rename`, `.name`, `.saveName`, `.nameSaved`,
  `.delete`, `.deleteWarning`, `.deleteForGood`, `.cancel`, `.wait` in the three files.
  `tests/unit/locales.test.ts` today expects exactly the keys of spec «Session and friendly errors»;
  it is extended to also read the «New texts» table of this spec (columns EN / UK / DE), so every
  key of each spec is checked word for word.
- **Rationale**: constitution VI and the same proof as in the previous feature.
- **Note**: the Profile labels («Change email», «Delete account»…) are still hard-coded from before;
  this feature does not touch them (backlog: three languages).
