# Feature Specification: Rename and delete a calendar

**Feature Branch**: `005-rename-delete-calendar` (code); this document lives on `spec-kit`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Calendar settings, minimum for now: rename and delete a calendar.
Today the settings cog in the month row of a calendar shows only «Coming soon» (spec «Product
description», FR-008). After this feature the cog opens a «Calendar settings» popover with two
actions: rename the calendar and delete the calendar. This is only the first part of backlog item
14 in docs/roadmap.md; changing the amount, sessions, price or payment date is NOT part of this
feature and stays in the backlog. Rename keeps all sessions and the share link. Delete removes the
calendar with all its sessions and its share link, after a confirmation step (like «Delete account»
in the Profile popover). Build it only from existing design-system components (Popover, Field,
Button, text actions; docs/design-system.md) and follow «Voice and tone». Texts go to the
translation files (EN / UK / DE)."

> **Scope.** This is the minimum of calendar settings needed now (the designer, 2026-12-16): rename
> and delete (roadmap item 14, «Calendar settings, required»). Changing amount, sessions, price per
> session, currency or payment date is out of scope: roadmap item 20, «Calendar settings, extended»
> (split by the designer on 2026-12-16).

## Clarifications

### Session 2026-12-16

- Q: What does the settings cog do in the «All» curtain? → A: It is hidden there, like the Share
  icon; rename and delete are only for a single calendar.
- Q: Are the new texts (EN / UK / DE) approved? → A: Yes, as in the table «New texts».
- Q: What is the label of the popover's Close icon (read by screen readers)? → A: «Close settings»
  / «Закрити налаштування» / «Einstellungen schließen».
- Q: The first «Delete calendar» — a text action like «Delete account» today, or a button? → A: A
  button (design-system Button); and «Delete account» in the Profile popover becomes a button too.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Rename a calendar (Priority: P1)

A person made a typo in a calendar's name, or the name no longer fits (another teacher, another
course). They open the calendar, press the settings cog, choose «Rename», type the new name and
save. The calendar keeps everything else: its sessions, numbers, place among the curtains and its
share link.

**Why this priority**: A wrong name stays on the screen every day and today the only way to fix it
is to create the calendar again and lose its sessions. Renaming is safe and the most frequent need.

**Independent Test**: Open a calendar «Yoga» with 3 sessions, rename it to «Yoga with Anna»: the
heading and the curtain strip show the new name, the 3 sessions and the counters are unchanged, and
an existing share link shows the new name.

**Acceptance Scenarios**:

1. **Given** a calendar is open, **When** the settings cog is pressed, **Then** the «Calendar
   settings» popover opens with two rows: «Rename» and «Delete calendar».
2. **Given** «Rename» is opened, **Then** the Name field shows the current name, ready to edit, with
   the «Save name» button under it.
3. **Given** a new name, **When** «Save name» is pressed, **Then** the heading, the collapsed curtain
   strip and (in «All») the calendar's name on its sessions show the new name, and the popover shows
   «Name saved.» in grey.
4. **Given** the calendar is shared, **When** it is renamed, **Then** the same link keeps working and
   shows the new name.
5. **Given** the Name field is empty or only spaces, **When** «Save name» is pressed, **Then** E8
   «What shall we call this calendar?» shows under the field and nothing is saved.
6. **Given** another calendar of the person is already called the same (any letter case), **When**
   «Save name» is pressed, **Then** E9 «Oh, trying to make a duplicate? This calendar already
   exists.» shows under the field and nothing is saved.
7. **Given** the same name with only letter case changed («yoga» → «Yoga»), **Then** it is saved.
8. **Given** saving fails on the server, **Then** «Something went wrong. Try again.» shows above
   «Save name», the field is not red, and the old name stays.

---

### User Story 2 — Delete a calendar (Priority: P1)

A pack is finished or was created by mistake. The person opens the calendar's settings, chooses
«Delete calendar», reads what will be lost, and confirms. The calendar, all its sessions and its
share link are gone; the other calendars stay as they are.

**Why this priority**: Without it, test or finished calendars clutter the curtains forever; the only
way out today is deleting the whole account.

**Independent Test**: With two calendars, delete one: it disappears from the curtains, «All»
disappears (only one calendar is left), the other calendar is open and unchanged, and the deleted
calendar's share link says «This link no longer works.».

**Acceptance Scenarios**:

1. **Given** «Delete calendar» is opened, **Then** it shows the warning «All sessions of this
   calendar are deleted with it, and its share link stops working. This can't be undone.» and a
   black «Delete calendar» button (design-system Button); nothing is deleted yet.
2. **Given** that, **When** «Delete calendar» is pressed, **Then** the final step shows the red
   «Delete for good» and «Cancel».
3. **Given** the final step, **When** «Cancel» is pressed, **Then** nothing is deleted and the
   popover goes back to the warning.
4. **Given** the final step, **When** «Delete for good» is pressed, **Then** the calendar and all its
   sessions are deleted, the popover closes and the calendar's curtain disappears.
5. **Given** the person had two calendars, **When** one is deleted, **Then** «All» disappears and the
   remaining calendar is open.
6. **Given** the person had one calendar, **When** it is deleted, **Then** «+ New» is open (grey, as
   when there are no calendars).
7. **Given** the deleted calendar was shared, **When** its link is opened, **Then** the page says
   «This link no longer works.».
8. **Given** deleting fails on the server, **Then** «Something went wrong. Try again.» shows above the
   buttons and nothing is deleted.

---

### Edge Cases

- **«All» curtain**: rename and delete apply to one calendar, not to «All», so «All» has no settings
  cog (like it has no Share icon); its month row keeps ‹ month ›, «Month ⌄» only (designer,
  2026-12-16).
- **Shared view-only page**: unchanged — no cog (spec «Product description», S11).
- **Popover behaviour**: like the other popovers — closes with Esc, the close icon or a click
  outside; one row open at a time (as in Profile). Closing it in the middle of deleting deletes
  nothing.
- **Order of curtains**: unchanged by renaming (calendars stay ordered by payment date).
- **Name rules**: the same as in the «+ New» form (E8, E9): spaces at both ends are trimmed; the
  calendar's own current name does not count as a duplicate.
- **Busy state**: while saving or deleting, the pressed button says «Wait…» and cannot be pressed
  again.
- **Keyboard**: every row, field and button can be reached and used with the keyboard (constitution
  V), as in Profile.
- **Phone and desktop**: the popover fits the screen on both, like Share and Profile; the calendar
  still fits without scroll (constitution IV).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The settings cog of a single calendar MUST open a «Calendar settings» popover instead
  of «Coming soon». The «All» curtain MUST NOT show the cog.
- **FR-002**: The popover MUST offer exactly two rows: «Rename» and «Delete calendar»; one row is
  open at a time.
- **FR-003**: Rename MUST change only the calendar's name; its sessions, amount, currency, payment
  date, place among curtains and share link MUST stay as they are.
- **FR-004**: The new name MUST follow the «+ New» name rules: not empty after trimming (E8), not the
  same as another calendar of the person in any letter case (E9).
- **FR-005**: The new name MUST show at once everywhere the calendar's name is shown: heading,
  collapsed curtain, «All», and its shared page.
- **FR-006**: Delete MUST take two steps — warning with «Delete calendar», then «Delete for good» or
  «Cancel» — and nothing MUST be deleted before «Delete for good».
- **FR-007**: Delete MUST remove the calendar, all its sessions and its share link; other calendars
  MUST stay unchanged.
- **FR-008**: After delete the curtains MUST update at once: the deleted one disappears, «All» shows
  only while two or more calendars are left, and the open curtain is the last remaining calendar, or
  «+ New» when none are left.
- **FR-009**: A person MUST be able to rename or delete only their own calendars (constitution VII).
- **FR-010**: Server or connection errors MUST show «Something went wrong. Try again.» above the
  button of that step, with details only in the console (same rule as spec «Session and friendly
  errors»).
- **FR-011**: All new texts MUST come from the translation files in English, Ukrainian and German
  (constitution VI), word for word as in the table below.
- **FR-012**: The popover MUST be built only from existing design-system parts: Popover, Field,
  Button, text actions and the row list of the Profile popover (constitution II).
- **FR-014**: In the Profile popover, the first step of «Delete account» MUST be the same black
  Button instead of the underlined text action (designer, 2026-12-16), so both deletes look alike;
  its text and the rest of the account deletion stay as they are.
- **FR-013**: Spec «Product description» MUST be updated: FR-008, the «Calendar settings» tooltip and
  «All has only the settings cog» (User Story 5) describe the new behaviour.

### New texts (approved by the designer 2026-12-16)

| Key | English | Ukrainian | German |
|---|---|---|---|
| Popover title | Calendar settings | Налаштування календаря | Kalendereinstellungen |
| Close icon label | Close settings | Закрити налаштування | Einstellungen schließen |
| Rename row | Rename | Перейменувати | Umbenennen |
| Name field | Name | Назва | Name |
| Save button | Save name | Зберегти назву | Namen speichern |
| Saved note | Name saved. | Назву збережено. | Name gespeichert. |
| Delete row | Delete calendar | Видалити календар | Kalender löschen |
| Delete warning | All sessions of this calendar are deleted with it, and its share link stops working. This can't be undone. | Усі заняття цього календаря буде видалено разом із ним, а посилання для перегляду перестане працювати. Цю дію не можна скасувати. | Alle Einheiten dieses Kalenders werden mit ihm gelöscht, und sein Link zum Ansehen funktioniert nicht mehr. Das lässt sich nicht rückgängig machen. |
| First delete button | Delete calendar | Видалити календар | Kalender löschen |
| Final delete button (red) | Delete for good | Видалити назавжди | Endgültig löschen |
| Cancel | Cancel | Скасувати | Abbrechen |
| Busy | Wait… | Зачекайте… | Moment… |

Errors reuse existing texts: E8 `errors.calendarNameMissing`, E9 `errors.calendarNameTaken`, generic
`errors.generic`.

### Key Entities

- **Calendar (pack)**: name, paid sessions, amount, currency, payment date, optional share link;
  owns its sessions. This feature changes only its name, or deletes it with everything it owns.
- **Session**: belongs to one calendar; deleted together with it.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A person can rename a calendar in under 20 seconds from opening it (cog → Rename → type
  → Save name).
- **SC-002**: After a rename, 100% of the calendar's sessions, counters and its share link are the
  same as before; only the name differs.
- **SC-003**: A calendar can be deleted only after two deliberate presses; 0 calendars are deleted by
  a single press or by closing the popover.
- **SC-004**: After a delete, 0 sessions of that calendar remain and its share link shows «This link
  no longer works.»; every other calendar has the same sessions and numbers as before.
- **SC-005**: Every new text exists in English, Ukrainian and German.
- **SC-006**: Rename and delete work on desktop and mobile; the calendar still fits the screen with
  no scroll.

## Assumptions

- The popover follows the Profile popover pattern (rows that open a form under them, two-step
  delete), so no new design-system component is needed; the designer confirms this at the plan step.
- The interface still shows English until the three-languages feature; Ukrainian and German texts
  are stored now (as in spec «Session and friendly errors»).
- Deleting a calendar deletes its sessions with it (the database already does so for a deleted
  account); no «undo» or archive.
- Renaming does not change the share link's code.
- No database change is expected: the person can already change and delete their own calendars;
  the plan confirms this.
