# Feature Specification: Sessions pass automatically

**Feature Branch**: `004-sessions-pass-automatically` (code); this document lives on `spec-kit`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "A planned session becomes «Passed» automatically once its day has
passed. Today the state is decided only once, when the session is scheduled: a past date is saved
as «Passed», today or later as «Planned», and a planned session stays «Planned» forever, even after
its day is over (black day, counted in Planned). Expected: as soon as the day of a planned session
is over, the session shows as «Passed» everywhere — the counters Passed / Planned / Not scheduled,
the day colour in the month (warm grey instead of black), the label «Passed» in the day and in the
day popover, the «All» curtain and the shared view-only link. A session scheduled for today stays
«Planned» until the day ends. This is the known defect in spec «Product description»
(specs/001-baseline-current-behaviour/spec.md, Edge Cases «Planned class whose date has passed»)
and backlog item 12 in docs/roadmap.md."

> **Source of decisions.** The designer decided on 2026-12-16 (spec «Product description»,
> Clarifications and Edge Cases) that a planned session MUST become «Passed» automatically once its
> date has passed. This spec fixes that known defect. Nothing else in the product changes: same
> screens, same looks, same texts, same rules for scheduling, editing and cancelling.

## Clarifications

### Session 2026-12-16

- Q: When does a session today turn «Passed»? → A: When its time is over; a session without a time
  — when the day is over (designer; replaces «today stays Planned until the day ends» from the input).
- Q: Which time counts as «over»: start or end? → A: The end time if there is one («10:00–11:00»
  and «–11:00» pass at 11:00); with only a start time («10:00») — the start time.
- Q: A session scheduled for today on a time that is already over? → A: «Passed» right away, like a
  session on a past date.
- Q: The time of a session that already turned «Passed» is changed to a later time today? → A: It is
  «Planned» again until the new time is over: the state always follows the date and time.
- Q: Whose «today» and clock? → A: The device the page is opened on (confirmed).
- Q: A «missed» state? → A: No; a session in the past counts as used, cancelling frees it
  (confirmed).

## User Scenarios & Testing *(mandatory)*

### User Story 1 — A planned session turns «Passed» when it is over (Priority: P1)

A person schedules a session for a coming day. Until the session is over, it is «Planned». Once it
is over, without the person doing anything, it shows as «Passed»: the
counters move it from Planned to Passed, the day in the month turns warm grey, and the session's
label reads «Passed».

**Why this priority**: The product exists to show facts — how many sessions are used, planned and
left (constitution I). Today every session that was planned ahead stays «Planned» forever, so the
counters lie: used sessions look like they are still ahead. This is the whole feature.

**Independent Test**: With a calendar that has a session planned for a day that is now in the past,
open the calendar: the session is counted in Passed, not in Planned, its day is warm grey, and its
label says «Passed».

**Acceptance Scenarios**:

1. **Given** a calendar of 10 paid sessions with 2 sessions planned on 10 December and today is
   16 December, **When** the calendar is opened, **Then** the counters read Passed 2, Planned 0,
   Not scheduled 8.
2. **Given** the same, **When** the month is shown, **Then** 10 December has the warm grey fill and
   grey text (passed look) and lists each session as «Passed» (with its start time if there is one).
3. **Given** the same, **When** 10 December is clicked, **Then** the day popover lists the sessions
   as «Passed».
4. **Given** a session today «10:00–11:00», **When** the calendar is opened at 10:30, **Then** it
   is «Planned»; **When** it is opened at 11:00 or later, **Then** it is «Passed».
5. **Given** a session today with only a start time «10:00», **When** the calendar is opened at
   10:00 or later, **Then** it is «Passed».
6. **Given** a session today with only an end time «–11:00», **When** the calendar is opened at
   11:00 or later, **Then** it is «Passed».
7. **Given** a session today without a time, **When** the calendar is opened at any time of today,
   **Then** it is «Planned»; **When** it is opened tomorrow, **Then** it is «Passed».
8. **Given** today the only session «10:00–11:00» and it is 15:00, **Then** today has the passed
   look; **Given** a second session today at 18:00, **Then** today looks planned (black) until 18:00.
9. **Given** a day with one session planned on a past date and one session that was already saved as
   passed, **Then** the day has the passed look and both are «Passed».

---

### User Story 2 — The same everywhere: «All» and the shared link (Priority: P2)

The rule applies wherever sessions are shown: in each calendar, in the «All» curtain and on the
view-only page opened by a share link. A guest looking at a shared calendar sees the same Passed and
Planned numbers as the owner.

**Why this priority**: The fix only helps if every view tells the same story. It builds on User
Story 1 and covers the other two places sessions are shown.

**Independent Test**: With two calendars, each with a session planned on a past date, open «All»
and a share link of one calendar: both show those sessions as «Passed» and count them in Passed.

**Acceptance Scenarios**:

1. **Given** two calendars, each with 1 session planned on a past date, **When** «All» is opened,
   **Then** Passed includes both sessions, Planned does not, and their days have the passed look.
2. **Given** a shared calendar with a session planned on a past date, **When** the link is opened
   by a guest (not logged in), **Then** the session shows as «Passed» and is counted in Passed.
3. **Given** a shared calendar with a session planned for a future date, **When** the link is
   opened, **Then** it still shows as «Planned».

---

### Edge Cases

- **The moment a session is over**: its end time if it has one; otherwise its start time; a
  session without a time — when its day is over (midnight).
- **Which «today»**: the day ends by the clock of the device the page is opened on — the same rule
  already used when a session is scheduled on a past date.
- **Page left open over midnight**: a page opened before midnight and still open after it shows
  the new states at the latest when the person comes back to the page or reloads it.
- **Scheduling on a past date**: unchanged — the session is «Passed» right away. The same now
  holds for a session scheduled for today on a time that is already over.
- **Edit and cancel**: unchanged — a session that turned «Passed» can still have its time edited or
  be cancelled from the day popover, exactly like any other session; cancelling frees its paid
  session (Not scheduled goes up by 1).
- **Editing the time**: the state follows the new time. A session today that turned «Passed»
  becomes «Planned» again if its new time is not over yet; a session moved to a time that is
  already over becomes «Passed». Removing the time of a session today makes it «Planned» until
  midnight. Sessions on past days stay «Passed» whatever their time.
- **Day with passed and planned sessions**: still looks planned (black), as today; with this feature
  such a day can only be today. Today turns to the passed look once all its sessions are over.
- **«All paid sessions are scheduled.»**: unchanged — Passed and Planned together still use up the
  paid sessions, so this message appears exactly when it does today.
- **Sessions planned before this feature**: sessions already saved as «Planned» on dates that are
  now in the past show as «Passed» from the first time the calendar is opened after release; no
  session is lost or doubled.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A session MUST be shown as «Passed» once it is over, and as «Planned» before that,
  whether it was scheduled ahead or on a past date or time.
- **FR-002**: A session is over at its end time if it has one; otherwise at its start time; a
  session without a time — when its day is over. A session on a day before today is always over;
  a session on a day after today is never over.
- **FR-003**: «Now» (date and time) MUST be taken from the device the page is opened on, the same
  rule as for scheduling.
- **FR-004**: FR-001 – FR-003 MUST apply to every place a session's state is shown or counted:
  the Passed / Planned / Not scheduled counters, the day look in the month grid, the state label in
  the day and in the day popover — in a single calendar, in «All» and on the shared view-only page.
- **FR-005**: The change MUST happen without any action by the person: no button, no confirmation,
  no message.
- **FR-006**: Not scheduled MUST stay paid − passed − planned, never below 0; the total of Passed +
  Planned + Not scheduled MUST not change when a session turns «Passed».
- **FR-007**: Scheduling, editing the time and cancelling MUST work as today, for passed and
  planned sessions alike; after scheduling or editing, the state MUST follow FR-001 – FR-002 for the
  new date and time (a past time today → «Passed», a later time today → «Planned»).
- **FR-008**: Sessions saved as «Planned» before this feature on dates now in the past MUST show as
  «Passed» (FR-001) without the person re-scheduling them; their date, time and calendar MUST stay
  as they are.
- **FR-009**: Looks and texts MUST stay as they are: the existing passed look (warm grey) and
  planned look (black), and the existing labels «Passed» and «Planned». No new component, colour
  or text.
- **FR-010**: Spec «Product description» MUST be updated: the Edge Case «Planned class whose date has
  passed» and the rule «set once when scheduled» describe the new behaviour.

### Key Entities

- **Session**: one paid session placed on a day of a calendar; has a date, an optional time and a
  state — «Passed» or «Planned». After this feature the state follows the date and time: over →
  Passed, not over yet → Planned (FR-002).
- **Calendar (pack)**: holds the number of paid sessions; its counters Passed, Planned and Not
  scheduled are counted from its sessions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of sessions that are over show as «Passed» and 0 of them show as «Planned», in
  every calendar, in «All» and on shared pages.
- **SC-002**: 100% of sessions that are not over yet show as «Planned».
- **SC-003**: The owner and a guest in the same time zone looking at the same shared calendar at
  the same time see the same Passed, Planned and Not scheduled numbers.
- **SC-004**: After release, the person's existing data needs 0 manual corrections: every session
  planned on a now-past date counts in Passed on first open.
- **SC-005**: The number of calendars and sessions is the same before and after release (nothing is
  lost or added).
- **SC-006**: Scheduling, editing and cancelling pass the same checks as before, on desktop and on
  mobile.

## Assumptions

- The device clock decides «now», as it already does for scheduling on a past date. A guest in
  another time zone may see the change a few hours earlier or later than the owner; that is
  accepted.
- There is no «missed» or «cancelled» state: a session in the past is counted as used. Cancelling
  stays the way to free a session that did not happen.
- No texts change, so no new entries in the translation files are needed.
- Whether the stored state is updated or the state is worked out from the date when shown is an
  implementation choice for the plan; the person sees the same result either way.
