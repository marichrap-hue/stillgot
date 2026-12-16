# Feature Specification: Baseline — Stillgot as it works today

**Feature Branch**: `spec-kit` (no feature branch: this spec documents existing behaviour)

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Baseline: document Stillgot exactly as it works today. Read the code
in src/ and the docs (README.md, CLAUDE.md, docs/design-system.md). Do not add or change behaviour;
where the code is ambiguous, mark it as a question for the designer. Cover every screen and popover
… For each one describe: the user scenario, every state … and the business rules … Add a table of
all error messages … Add a table of all other interface texts. Add the data model."

> **How to read this spec.** Everything below describes what the product does **today**, read from
> the code on 2026-12-16. Nothing here is a proposal. Where today's behaviour looks unintended or the
> code allows two readings, it is listed in [Notes for the designer](#notes-for-the-designer); the
> three biggest questions were answered on 2026-12-16 (see [Clarifications](#clarifications)). All
> interface text is English only today.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Track a prepaid pack in a month calendar (Priority: P1)

A signed-in person opens Stillgot and sees one calendar per prepaid pack. The open calendar shows how
many classes are paid, passed, planned and not scheduled yet, and a month grid where passed days are
warm grey and planned days are black.

**Why this priority**: This is the purpose of the product: see at a glance how many paid classes are
left.

**Independent Test**: Sign in with an account that has one pack with some passed and some planned
classes; check the counters and day colours against the data.

**Acceptance Scenarios**:

1. **Given** a pack of 10 paid classes with 3 passed and 2 planned, **When** its calendar is open,
   **Then** the counters read Passed 3, Planned 2, Not scheduled 5, and the black badge reads
   «10 Paid» with the payment date as `DD.MM.YY` (no date if none was given).
2. **Given** a day with only passed classes, **When** the month is shown, **Then** the day has the
   warm grey fill and grey text, and lists each class as «Passed» (with start time if there is one).
3. **Given** a day with at least one planned class, **When** the month is shown, **Then** the day is
   black with white text, lists each class as «Planned» or «Passed», and on desktop shows a pencil
   icon.
4. **Given** the calendar is open, **When** the person presses the left or right arrow, **Then** the
   previous or next month is shown. The calendar always opens on the current month.

---

### User Story 2 — Create a new calendar (pack) (Priority: P1)

The person opens the «+ New» curtain and fills in name, price per class, amount, classes, currency
and (optionally) the payment date. Price, amount and classes calculate each other.

**Why this priority**: Without a calendar nothing else works; a new account has no data.

**Independent Test**: With an empty account, create one calendar; it opens straight away.

**Acceptance Scenarios**:

1. **Given** price 75 is typed, **When** amount 750 is typed, **Then** classes becomes 10.
2. **Given** price 75 and classes 10, **When** classes is changed to 12, **Then** amount becomes 900
   and price stays 75.
3. **Given** price is empty, **When** amount 750 and classes 10 are typed, **Then** price shows 75
   and keeps following amount ÷ classes until the person types a price themselves.
4. **Given** a valid form, **When** «Create calendar» is pressed, **Then** the calendar is saved, a
   curtain for it appears, and it opens.
5. **Given** a calendar called «Yoga» exists, **When** a new one is named «yoga», **Then** the error
   «You already have a calendar with this name.» appears under Name and nothing is saved.

---

### User Story 3 — Schedule, retime and cancel classes on a day (Priority: P1)

The person clicks a day and a «Schedule class» popover opens next to it. It lists the classes already
on that day (each can be retimed or cancelled) and lets the person schedule one more, optionally with
a time.

**Why this priority**: Passed and planned counts come only from classes placed on days.

**Independent Test**: In a calendar with free classes, schedule a class on a future day, edit its
time, then cancel it; counters change each time.

**Acceptance Scenarios**:

1. **Given** a pack with free (not scheduled) classes, **When** a future day or today is clicked and
   «Schedule class» is pressed, **Then** a planned class is added on that day, the popover closes, and
   Planned goes up by 1.
2. **Given** the same, **When** a day in the past is chosen, **Then** the class is saved as passed
   and Passed goes up by 1.
3. **Given** all paid classes of the pack are already placed on days, **When** a day is clicked,
   **Then** the popover says «All paid classes are scheduled.» and has no schedule form; existing
   classes of that day can still be edited or cancelled.
4. **Given** a class on the day, **When** «Cancel» then «Yes» is pressed, **Then** the class is
   removed, counters update, and the popover stays open.
5. **Given** a class on the day, **When** «Edit», a new From/To and «Save time» are pressed, **Then**
   the time is saved; clearing both fields saves the class with no time («No time»).
6. **Given** From is 11:00, **When** To is set to 10:00 or 11:00, **Then** «End time must be after
   start time.» appears and the save button is disabled.

---

### User Story 4 — Sign up, log in and reset the password (Priority: P1)

A new person signs up with email and password, confirms the email by a link, and logs in. A person
who forgot the password asks for a reset link and sets a new password.

**Why this priority**: All data is private per account; there is no way in without an account.

**Independent Test**: Sign up with a new email, confirm, log in; then reset the password by email.

**Acceptance Scenarios**:

1. **Given** the Sign up curtain, **When** a password shorter than 8 characters is sent, **Then**
   «Password must be at least 8 characters.» appears under Password.
2. **Given** a valid sign-up, **When** «Create account» is pressed, **Then** the curtain shows «Check
   your email» and «We sent a link to <email>. Open it to confirm your account, then log in.»
3. **Given** wrong credentials, **When** «Log in» is pressed, **Then** both fields turn red and
   «Wrong email or password.» appears under Password.
4. **Given** «Forgot password?» → email → «Send link», **When** sent, **Then** «Check your email» and
   «We sent a link to <email>. Open it to set a new password.» are shown with «Back to log in».
5. **Given** the person opens the reset link, **When** the site loads, **Then** the «New password»
   screen is shown; after «Save password» with 8+ characters the person lands in their calendars.

---

### User Story 5 — See everything together in «All» (Priority: P2)

With two or more calendars, an «All» curtain shows all packs together: summed counters, every class
in one month grid labelled with its calendar name, and scheduling into any calendar that has free
classes.

**Why this priority**: Useful for a coach or a student with several packs; not needed with one pack.

**Independent Test**: With two calendars, open «All»; counters equal the sum of both; schedule a class
into the second calendar from «All».

**Acceptance Scenarios**:

1. **Given** only one calendar, **Then** there is no «All» curtain.
2. **Given** two or more calendars, **When** «All» is open, **Then** there is no Paid badge, counters
   are sums, and each class in a day shows its calendar name instead of «Passed»/«Planned».
3. **Given** «All» is open and a day is clicked, **Then** the popover has a «Calendar» choice listing
   only calendars with free classes as «<name> · N left»; the first is preselected.
4. **Given** «All» is open, **Then** there is no Share icon and no settings cog (the cog is gone from
   «All» since spec «Rename and delete a calendar»).

---

### User Story 6 — Share a calendar view-only by link (Priority: P2)

The person opens Share on a single calendar, creates a link and copies it. Anyone with the link sees
that calendar read-only without logging in. The person can stop sharing; the old link then stops
working.

**Why this priority**: Lets a coach show a client their pack, or a student show their coach.

**Independent Test**: Create a link, open it in a private window, check it is read-only; stop
sharing, reload — «This link no longer works.»

**Acceptance Scenarios**:

1. **Given** no link exists, **When** Share is opened, **Then** only «Create link» is shown.
2. **Given** «Create link» is pressed, **Then** the link appears in a read-only field with «Copy
   link» and «Stop sharing».
3. **Given** «Copy link» is pressed, **Then** the link is copied and the button reads «Copied».
4. **Given** «Stop sharing» is pressed, **Then** the link is removed; opening the old link shows
   «This link no longer works.»
5. **Given** a new link is created after stopping, **Then** it is a different link; the earlier one
   keeps not working.

---

### User Story 7 — Manage the profile (Priority: P3)

From the person icon, the person opens the Profile popover: sees their email, changes email or
password, sets the default currency for new calendars, or deletes the account.

**Why this priority**: Needed, but rarely used.

**Independent Test**: Change the default currency and check the New calendar form starts with it;
delete a test account and check its calendars are gone.

**Acceptance Scenarios**:

1. **Given** the Profile popover, **When** a row is pressed, **Then** that row opens its form; only
   one row is open at a time; pressing it again closes it.
2. **Given** «Change email» with the current email, **When** sent, **Then** «This is already your
   email.» appears under New email.
3. **Given** a new email is sent, **Then** «We sent a confirmation link to <email>. Your email changes
   once you open it.» appears; the email changes only after the link is opened.
4. **Given** «Default currency» → USD → «Save currency», **Then** «Saved. New calendars start with
   USD.» appears and the row shows USD; the New calendar form now starts with USD.
5. **Given** «Delete account» → «Delete account» → «Delete my account for good», **Then** the
   account, all its calendars and classes are deleted, and the person sees the Log in screen.

---

### User Story 8 — Open a shared calendar as a guest (Priority: P2)

A person opens a link of the form `…/?view=<code>`. They see one calendar read-only: the logo,
«View only», name, Paid badge, counters and the month grid, with month navigation.

**Independent Test**: Open a valid link without being logged in; days cannot be clicked; no profile,
log out, share or settings.

**Acceptance Scenarios**:

1. **Given** a valid link, **Then** the page shows name, «N Paid» with payment date, Passed / Planned
   / Not scheduled, and the month grid with classes and times; amount and currency are never shown.
2. **Given** the owner herself opens the link while logged in, **Then** she sees the same view-only
   page, not her calendars.
3. **Given** the link was stopped, **Then** the page shows the logo and «This link no longer works.»

---

### Edge Cases

- **Planned class whose date has passed**: ~~the class kept its «Planned» state forever~~ Fixed by
  spec «Sessions pass automatically» (`specs/004-sessions-pass-automatically`): a class is «Passed»
  once it is over — at its end time, else its start time, else at the end of its day — by the
  device clock, everywhere.
- **Today**: a class today is «Planned» until it is over (see the line above), then «Passed».
- **Day with both passed and planned classes**: the whole day is black (planned look).
- **Time is optional** (designer, 2026-12-16): the person can enter a time or skip it and save the
  class without time.
- **Time with only «To»**: today a class can be saved with an end time and no start time; it then
  shows «No time» everywhere, and the day cell shows no time. **Known defect** (designer,
  2026-12-16): «To» alone is allowed and MUST be shown as «–11:00». To be fixed in a separate spec.
- **More classes placed than paid**: not possible through the interface (scheduling is offered only
  while Not scheduled > 0). If it happened, Not scheduled shows 0, never a negative number.
- **Popover near the screen edge**: the Schedule popover opens to the right of the day; if there is
  no room, to the left; it never goes outside the screen.
- **Closing popovers**: Schedule, Share and Profile close with Esc, the close icon, or a click outside;
  clicking the same day again closes the Schedule popover.
- **Malformed share link** (code that is not a valid link code): the raw server error text is shown in
  red instead of «This link no longer works.»
- **Amount that does not split**: price 75, amount 700 → classes shows 9.33 and saving fails with the
  Classes error.
- **Decimal comma**: «37,5» is read as 37.5 in price, amount and classes.
- **Empty required field in a form**: the browser's own «fill in this field» bubble appears (in the
  browser's language), not a Stillgot message, because those fields are marked required.

## Screens and popovers

Each section: scenario · states · rules. «Loading» in every place below means: nothing is drawn until
the data arrives (there is no loading indicator anywhere).

### S1. Log in (curtain «Log in»)

- **Scenario**: A signed-out person sees two curtains: «Log in» (grey, open first) and «Sign up»
  (white). Logo «Stillgot» top left, title «Log in» top right, black line, then Email, Password (with
  show/hide eye), the black «Log in» button, and «Forgot password?» below.
- **States**: empty (fields blank) · busy (button reads «Wait…», faded, disabled) · error (see error
  table) · success (calendars open). There is no disabled state other than busy.

### S2. Sign up (curtain «Sign up»)

- **Scenario**: Email, Password with hint «At least 8 characters», button «Create account».
- **States**: empty · busy («Wait…») · error · success: title becomes «Check your email» with the note
  about the confirmation link. The success view has no «Back» link; the person can open the «Log in»
  curtain.
- **Rules**: password at least 8 characters, checked before sending. The confirmation link brings the
  person back to the site.

### S3. Reset password (inside the Log in curtain)

- **Scenario**: «Forgot password?» → title «Reset password», Email, «Send link», «Back to log in».
- **States**: empty · busy · error · success: «Check your email» with «Back to log in».
- **Rules**: the email in the field is kept between Log in and Reset views.

### S4. New password (full screen)

- **Scenario**: Opening the reset link shows a single grey screen «New password» with Password (hint
  «At least 8 characters») and «Save password».
- **States**: empty · busy · error · success: the calendars open (the person is signed in).
- **Rules**: at least 8 characters.

### S5. Curtains (signed in)

- **Scenario**: The screen is a row of curtains (a column on phones). One is open full width; the
  others are 56 px strips with their name written sideways (on phones: horizontal bands with the
  name). Clicking a strip opens it; the old content slides out and the new slides in.
- **Order**: «+ New» far left → «All» (only when there are 2+ calendars) → one curtain per calendar,
  ordered by payment date, oldest first; calendars without a payment date come last; equal dates keep
  creation order.
- **Colours**: «+ New» is white; while there are no calendars it is grey. Counting from the curtain
  right after «+ New», curtains alternate grey, white, grey… «All» takes part in this alternation, so
  with «All» present: «All» grey, first calendar white, second grey, and so on; without «All»: first
  calendar grey. This is intended (designer, 2026-12-16): «All» takes part in the alternation, so
  when a second calendar is added, «All» appears grey and every calendar's colour flips.
- **Which curtain is open**: the one last chosen; if none was chosen yet (or it no longer exists) —
  the last calendar in the order; with no calendars — «+ New». After creating a calendar, that
  calendar opens.
- **Top bar of every open curtain**: logo «Stillgot» left; Log out icon and Profile icon right. Log
  out happens at once, without asking.
- **States**: loading (blank) · load error (raw error text in red top left instead of the curtains) ·
  empty (only «+ New», grey, open) · normal.

### S6. New calendar form (curtain «+ New»)

- **Scenario**: Title «New calendar». Fields in order: Name (hint «Yoga, English…»), Price per class,
  then in one row Amount, Classes, Currency (list), then Paid on (date, hint «Optional»), and the
  button «Create calendar».
- **States**: empty (currency preset to the profile's default currency, EUR if none) · busy («Wait…»)
  · field errors (red label, red line, message under the field) · form error (red text above the
  button) · success (new calendar opens; the form is not cleared).
- **Calculation rules (today)**:
  - amount = classes × price per class.
  - A price typed by the person is never changed automatically.
  - Typing price (> 0): if classes is filled → amount is recalculated; else if amount is filled →
    classes is recalculated.
  - Typing amount with a typed price → classes = amount ÷ price.
  - Typing classes with a typed price → amount = classes × price.
  - While price was not typed (or was cleared): price = amount ÷ classes whenever both are filled,
    otherwise price is emptied.
  - Calculated numbers are rounded to 2 decimals without trailing zeros (750, 37.5, 12.33).
- **Validation order on «Create calendar»** (first failing rule shows, one error at a time): name not
  blank → name not used by another calendar (case-insensitive) → price > 0 → amount > 0 → classes is
  a whole number ≥ 1.
- **Currencies**: EUR, USD, UAH, GBP, PLN, CHF, CAD.
- **Payment date**: optional; any date allowed.
- Amount and currency are saved but not shown anywhere in the product today.

### S7. Month calendar (open calendar curtain, and «All»)

- **Scenario**: Under the top bar: Paid badge on the left (single calendar only), calendar name large
  on the right (on narrow screens the name wraps below the badge). Black line, then three counters:
  Passed (left), Planned (centre, grey), Not scheduled (right). Black line, then the month row:
  ‹ Month Year ›, the «Month ⌄» label, Share icon and Settings cog (single calendar only). Then weekday
  names Mon…Sun and the month grid.
- **Counters**: Passed = classes in state passed; Planned = classes in state planned; Not scheduled
  = paid − passed − planned, never below 0. In «All» each counter is the sum over all calendars.
- **Grid**: weeks start on Monday; rows share the remaining height equally, so the month always fits
  the screen without scrolling, whatever the number of weeks. Days outside the month are empty cells.
- **Day look**: no classes → white/grey background of the curtain; only passed classes → warm grey
  fill, grey text; any planned class → black fill, white text, pencil icon on desktop. Each class is a
  line: start time (if any) + «Passed»/«Planned» (or the calendar name in «All»).
- **Non-working controls**: «Month ⌄» does nothing. The Settings cog opens «Calendar settings»
  (rename, delete) — see spec «Rename and delete a calendar»; it no longer shows «Coming soon».
- **States**: normal · hover on an empty day (light tint) · read-only (shared page: days cannot be
  clicked, no hover, no pencil, no Share, no cog).
- **Rules**: Clicking any day — past, today or future, any month — opens the Schedule popover; there
  is no date limit.

### S8. Schedule class popover (on a day)

- **Scenario**: Header: the date as «Mon, 1 Dec 2026» and a close icon. Below a black line: the list
  of classes on that day, sorted by start time, classes without time last. Each row: time
  («10:00–11:00», «10:00» or «No time»), state («Passed»/«Planned», with «<calendar> · » in front in
  «All»), and text actions «Edit» and «Cancel». Below: (in «All» only) «Calendar» choice; From (hint
  «Optional») and To; the black «Schedule class» button.
- **States**:
  - empty day: no list, just the form.
  - no free classes: «All paid classes are scheduled.» instead of the form.
  - edit row: From / To, «Save time» (black), «Keep as is»; busy «Wait…».
  - cancel row: «Cancel class?» with a red «Yes» (busy «…») and «Keep».
  - time error: message under the time fields, button disabled (grey).
  - busy: «Wait…», disabled.
  - server error: red text above the button, or under the class row.
- **Rules**:
  - Scheduling is limited to paid classes: a calendar is offered only while its Not scheduled > 0.
  - One class per press; no repeats. Several classes on one day are allowed, also from the same
    calendar.
  - A class is «Passed» once it is over, «Planned» before that (spec «Sessions pass automatically»).
  - Time is optional; end must be after start when both are set.
  - «Cancel» deletes the class (it is not kept as «cancelled»); its paid class becomes free again.
  - After scheduling, the popover closes; after edit or cancel it stays open.
  - Editing changes only the time, not the date, state or calendar.

### S9. Share for viewing popover

- **Scenario**: Share icon (single calendar only) → popover «Share for viewing» with close icon.
- **States**: no link («Create link», busy «Wait…») · link exists (read-only link field that selects
  itself on focus, «Copy link» → «Copied», «Stop sharing», busy «Wait…») · error (red text at the
  bottom).
- **Rules**: one link per calendar at a time. Stopping removes it; a new link is a new code. The link
  shows only that one calendar.

### S10. Profile popover

- **Scenario**: Person icon → popover under it. Header: the person's email and close icon. Rows,
  each opening its form under it (one at a time): «Change email», «Change password», «Default
  currency» (current value shown grey on the right), «Delete account».
- **States per row**: closed · open · busy («Wait…») · error (under the field, or above the button
  for currency) · success note in grey text.
- **Rules**:
  - Change email: the new address must differ from the current one (case-insensitive); it takes effect
    only after the confirmation link is opened.
  - Change password: at least 8 characters; after saving the field is cleared, «Password changed.».
  - Default currency: from the same list as the form; applies to the New calendar form at once.
  - Delete account: two steps (explanation + «Delete account», then the red «Delete my account for
    good» or «Cancel»). Deleting removes the account, its sign-in, all its calendars, all their
    classes, and so also their share links (they stop working). The person is signed out and sees the
    Log in screen. It cannot be undone.

### S11. Shared view-only page

- **Scenario**: A link `…/?view=<code>` opens one calendar without logging in, for anyone, including
  the owner when signed in.
- **Shows**: «Stillgot» and «View only» top row; Paid badge (classes paid and payment date); name;
  Passed / Planned / Not scheduled; month grid with each class's start time and state; month
  navigation; the inactive «Month ⌄» label.
- **Does not show**: amount, currency, other calendars, profile, log out, share, settings; days can't
  be clicked.
- **States**: loading (blank) · valid (as above, grey background) · link stopped or unknown («This
  link no longer works.») · error (raw text in red).

## Requirements *(mandatory)*

### Functional Requirements

Access and accounts

- **FR-001**: The product MUST let a person create an account with email and a password of at least 8
  characters, confirmed through an emailed link.
- **FR-002**: The product MUST let a person log in with email and password, and reset a forgotten
  password through an emailed link that leads to the «New password» screen.
- **FR-003**: Each signed-in person MUST see only their own calendars and classes.
- **FR-004**: The product MUST let a signed-in person log out at once from the top bar.

Calendars

- **FR-005**: The product MUST let a person create a calendar with a name, price per class, amount,
  whole number of classes ≥ 1, currency and optional payment date, applying the calculation and
  validation rules in S6.
- **FR-006**: Calendar names MUST be unique per person, ignoring letter case and surrounding spaces.
- **FR-007**: The product MUST show calendars as curtains in the order and colours given in S5, with
  «All» only from two calendars.
- **FR-008**: A calendar can be renamed or deleted from its settings cog (spec «Rename and delete a
  calendar»); changing its amount, sessions, price or payment date is still not possible.

Classes

- **FR-009**: The product MUST show Passed, Planned and Not scheduled as defined in S7, per calendar
  and summed in «All».
- **FR-010**: The product MUST let a person schedule one class at a time on any date, only into a
  calendar with Not scheduled > 0, with optional start and end time (end after start).
- **FR-011**: A class MUST be shown as Passed once it is over (end time, else start time, else end of
  its day), and as Planned before that; the state follows the date and time, also after edits
  (spec «Sessions pass automatically»).
- **FR-012**: The product MUST let a person change the time of a class or cancel (delete) it, with a
  confirmation step for cancel.
- **FR-013**: The month grid MUST always fit the screen without scrolling and show day looks as in S7.

Sharing

- **FR-014**: The product MUST let a person create, copy and stop a view-only link for a single
  calendar; a stopped link MUST stop working at once.
- **FR-015**: A shared link MUST show only the items listed in S11 and never amount or currency.

Profile

- **FR-016**: The product MUST let a person change email (after confirmation), change password,
  set a default currency for new calendars, and delete their account with everything in it.

Errors

- **FR-017**: Errors MUST appear in red under the field they belong to, with the texts in the error
  table below; errors without a field appear above the main button.

### Error messages

«Raw» = the server's own English message is shown as it is; Stillgot does not translate it.

| # | Exact text | When it appears | Where it sits |
|---|---|---|---|
| E1 | Wrong email or password. | Log in with wrong email or password | Under Password; Email and Password both red |
| E2 | Email not confirmed yet — open the link we sent you. | Log in before confirming the email | Under Email |
| E3 | This email is already registered. Log in instead. | Sign up with an email the server reports as taken | Under Email |
| E4 | Password must be at least 8 characters. | Sign up, New password, Profile → Change password with < 8 characters | Under Password |
| E5 | *Raw server message* | Log in / Sign up / Reset / New password: any other server error that mentions «email» | Under Email |
| E6 | *Raw server message* | Same screens: any other server error that mentions «password» | Under Password |
| E7 | *Raw server message* | Same screens: any other server error | Above the main button |
| E8 | Give the calendar a name. | New calendar: name is only spaces | Under Name |
| E9 | You already have a calendar with this name. | New calendar: same name as an existing calendar, any case | Under Name |
| E10 | Enter the price of one class, e.g. 75. | New calendar: price not a number or ≤ 0 | Under Price per class |
| E11 | Enter the amount, e.g. 750. | New calendar: amount not a number or ≤ 0 | Under Amount |
| E12 | The amount does not split into whole classes at this price. | New calendar: classes empty, not whole, or < 1 | Under Classes |
| E13 | *Raw server message* | New calendar: saving failed | Above «Create calendar» |
| E14 | End time must be after start time. | Schedule popover or Edit row: To is equal to or before From | Under the From / To row; button disabled |
| E15 | *Raw server message* | Schedule popover: scheduling failed | Above «Schedule class» |
| E16 | *Raw server message* | Edit / Cancel a class failed | Under that class row |
| E17 | *Raw server message* | Share: create or stop link failed | Bottom of the Share popover |
| E18 | This is already your email. | Profile → Change email: same as current, any case | Under New email |
| E19 | *Raw server message* | Profile → Change email or Change password failed | Under New email / Password |
| E20 | *Raw server message* | Profile → Save currency failed | Above «Save currency» |
| E21 | *Raw server message* | Profile → Delete account failed | Under the delete buttons |
| E22 | *Raw server message* | Calendars could not load | Top left of the page, instead of curtains |
| E23 | *Raw server message* | Shared page could not load (e.g. malformed link) | Top left of the page |
| E24 | *Browser's own message* | Any required field left empty, or Email not in email format | Browser bubble next to the field |

### Other interface texts

| Place | Texts (exact) |
|---|---|
| Everywhere | Stillgot (logo) · Wait… (busy buttons) |
| Auth curtains | Log in · Sign up (curtain names and titles) |
| Log in | Email · Password · Log in · Forgot password? |
| Reset password | Reset password · Email · Send link · Back to log in |
| Check your email (reset) | Check your email · We sent a link to <email>. Open it to set a new password. · Back to log in |
| Sign up | Email · Password · At least 8 characters · Create account |
| Check your email (sign up) | Check your email · We sent a link to <email>. Open it to confirm your account, then log in. |
| New password | New password · Password · At least 8 characters · Save password |
| Password field (icon labels) | Show password · Hide password |
| Curtains | + New · All · <calendar name> |
| Top bar (icon labels) | Log out · Profile |
| New calendar | New calendar · Name · Yoga, English… · Price per class · Amount · Classes · Currency · EUR · USD · UAH · GBP · PLN · CHF · CAD · Paid on · Optional · Create calendar |
| Calendar header | <N> Paid · <DD.MM.YY> · <calendar name> |
| Counters | Passed · Planned · Not scheduled |
| Month row | January … December · <year> · Month |
| Calendar settings | see spec «Rename and delete a calendar», table «New texts» |
| Month row (icon labels) | Previous month · Next month · Share calendar · Calendar settings (single calendar only) |
| Grid | Mon · Tue · Wed · Thu · Fri · Sat · Sun · Passed · Planned · <calendar name> (in All) · Edit lesson (pencil icon label) |
| Schedule popover | <Mon, 1 Dec 2026> · Close (icon label) · No time · Passed · Planned · Edit · Cancel · Cancel class? · Yes · … · Keep · From · To · Optional · Save time · Keep as is · Calendar · <name> · <N> left · All paid classes are scheduled. · Schedule class |
| Share popover | Share for viewing · Close (icon label) · Link (field label) · Create link · Copy link · Copied · Stop sharing |
| Profile popover | <email> · Close profile (icon label) · Change email · New email · We sent a confirmation link to <email>. Your email changes once you open it. · Change password · Password · At least 8 characters · Save password · Password changed. · Default currency · <currency> · Save currency · Saved. New calendars start with <currency>. · Delete account · All your calendars and classes are deleted with the account. This can't be undone. · Delete my account for good · Cancel |
| Shared page | Stillgot · View only · This link no longer works. |

### Key Entities *(data model)*

**Calendar (pack)** — one prepaid pack of classes; belongs to one person.

| Field | Required | Notes |
|---|---|---|
| Identifier | Yes (automatic) | |
| Owner | Yes (automatic) | The signed-in person; deleted with the account |
| Name | Yes | Not blank; unique per person ignoring case (checked by the form only) |
| Classes paid | Yes | Whole number > 0 |
| Payment date | No | Date; empty = not paid yet / not given |
| Amount | No (the form always fills it) | Number ≥ 0, 2 decimals |
| Currency | No (the form always fills it) | Three capital letters |
| Share code | No | Present = view-only link is on; unique |
| Created at | Yes (automatic) | Used to order calendars with the same payment date |

**Class (lesson)** — one class placed on a day; belongs to one calendar and one person.

| Field | Required | Notes |
|---|---|---|
| Identifier | Yes (automatic) | |
| Owner | Yes (automatic) | Deleted with the account |
| Calendar | Yes | Deleted with its calendar |
| Date | Yes | Any date |
| State | Yes | Passed or Planned; worked out from date and time by the device clock (spec «Sessions pass automatically») |
| Start time | No | Hours and minutes |
| End time | No | Must be after start time when both are set |
| Created at | Yes (automatic) | |

**Person (account)** — email, password, confirmed email, and one setting: default currency (EUR
when not set).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The designer confirms that 100% of statements in this spec match the live product, or
  marks each one that doesn't.
- **SC-002**: Every one of the 11 screens and popovers in scope has a scenario, its states and its
  rules described (11 of 11).
- **SC-003**: Every error text shown by the product appears in the error table (0 missing when
  checked against the product).
- **SC-004**: A tester who has never used Stillgot can check each acceptance scenario above in the
  live product using only this spec.
- **SC-005**: Every open question is answered by the designer before any change to the behaviour
  it concerns is planned.

## Assumptions

- This spec describes behaviour, not code; it is the baseline that future specs change.
- Texts are taken from the product as written; the product is English only today.
- Server messages marked «raw» depend on the sign-in service and can change without notice.
- Constitution gaps (languages, tests, keyboard use, WCAG) are known and are backlog; they are not
  described here as requirements.

## Notes for the designer

These are observations about today's behaviour. They are not changes; each needs your decision
only if you want it different.

1. A day with both a passed and a planned class looks fully planned (black).
2. Amount and currency are saved but never shown, not even to the owner.
3. After creating a calendar, the «+ New» form keeps the values that were typed.
4. Malformed share links show a raw technical error instead of «This link no longer works.».
5. If copying the link fails (the browser refuses), nothing is shown.
6. There is no loading indicator anywhere: screens stay blank until data arrives.
7. Log out happens at once, without asking.
8. The page language is set to Ukrainian while all text is English.
9. The schedule popover lets you put two classes from the same calendar on one day.
10. «To» without «From»: allowed today, but the class then shows «No time». Decided: show it as
    «–11:00» (known defect, see Edge Cases).

## Clarifications

### Session 2026-12-16

- Q: Should planned classes become «Passed» automatically once their date has passed? → A: Yes.
  Today they don't: recorded as a known defect, to be fixed in a separate spec.
- Q: Should «To» without «From» be allowed? → A: Time is optional: the person can enter a time or
  skip it.
- Q: How should a class with «To» but no «From» be shown? → A: As «–11:00». Today it shows «No
  time»: recorded as a known defect, to be fixed in a separate spec.
- Q: Should «All» be part of the grey/white alternation? → A: Yes, as it works today.

### Designer review 2026-12-16

Decisions on the «Notes for the designer». This spec still describes today's behaviour; each
change below is backlog for its own spec.

| Note | Decision |
|---|---|
| 1. Day with passed and planned classes looks planned | OK, keep |
| 2. Amount and currency never shown | Show them to the owner |
| 3. «+ New» keeps typed values after creating | After creating, the form is fully empty the next time it opens |
| 4. Malformed share link shows a raw error | Design an error page |
| 5. Copy link failure shows nothing | Notify about success and failure of actions (design needed) |
| 6. No loading indicator | Show loading: a standard indicator first, own design later |
| 7. Log out without asking | Ask for confirmation |
| 8. Page language Ukrainian, text English | Page language must match the interface language |
| 9. Two classes of one calendar on one day | OK, keep |
| 10. «To» without «From» shows «No time» | Show «–11:00» (already decided) |

**Terminology.** «Class» is replaced by a neutral word across the product: English **session**,
Ukrainian **заняття**, German **Einheit** («Schedule session», «Sessions», «Price per session»).

**Voice and tone.** Interface texts are friendly, with humour. Recorded in `docs/design-system.md`.

**New error texts** (English / Ukrainian; German to be proposed and approved):

| # | English | Ukrainian |
|---|---|---|
| E1 | Wrong email or password. | Невірний пароль або пошта. |
| E2 | Oops, your email isn't confirmed yet. Check your inbox and confirm it. | Упс, пошта ще не підтверджена. Загляньте в пошту й підтвердьте її. |
| E3 | Looks like this email already has an account. Log in with it instead. | Схоже, ця пошта вже має акаунт. Увійдіть з нею. |
| E4 | Security needs a longer password. | Безпека вимагає довшого пароля. |
| E8 | What shall we call this calendar? | Як назвемо календар? |
| E9 | Oh, trying to make a duplicate? This calendar already exists. | Ой, ви намагаєтесь створити дубль? Такий календар уже існує. |
| E10 | How much is one session? | Скільки коштує одне заняття? |
| E11 | How much did you pay for the pack? | Яку суму ви сплатили за пакет занять? |
| E12 | Sessions must be a whole number — half a session won't count 🙂 | Занять має бути ціле число — половинку не зарахують 🙂 |
| E14 | Are you Benjamin Button, living backwards in time? Sorry, here time only moves forward. | Ой, ви Бенджамін Баттон і живете в часі навпаки? На жаль, у нас час іде вперед. |
| E18 | This is already your current email. To change it, enter a different one. | Це і є ваша поточна пошта. Якщо необхідно змінити пошту, введіть іншу. |
| All raw server messages (E5–E7, E13, E15–E17, E19–E23) | Something went wrong. Try again. | Щось пішло не так. Спробуйте ще раз. |

