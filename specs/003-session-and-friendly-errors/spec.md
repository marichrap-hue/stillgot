# Feature Specification: Session and friendly errors

**Feature Branch**: `003-session-and-friendly-errors` (code); this document lives on `spec-kit`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Rename «class» to «session» across the whole interface (EN session, UK
заняття, DE Einheit: «Schedule session», «Sessions», «Price per session», «Cancel session?», «All
paid sessions are scheduled.» and every other place) and replace the error messages with the new
friendly texts. All decisions are in spec «Product description»
(specs/001-baseline-current-behaviour/spec.md), section «Designer review 2026-12-16»: Terminology,
Voice and tone, and the table «New error texts» (E1–E4, E8–E12, E14, E18, and «Something went
wrong. Try again.» instead of every raw server message). Follow docs/design-system.md «Voice and
tone». German texts are not approved yet."

> **Source of decisions.** The words and texts below were decided by the designer on 2026-12-16 in
> spec «Product description», section «Designer review 2026-12-16». Error numbers (E1…E24) are the
> ones from the «Error messages» table of that spec. Nothing else in the product changes: same
> screens, same rules, same places for every message.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — One neutral word: «session» (Priority: P1)

People pay for very different things: a yoga class, a language lesson, a training, a consultation.
Today the interface calls every one of them a «class», which fits only some of them. After this
feature the interface says **session** everywhere the paid unit is meant.

**Why this priority**: The word is on the main screens (the «+ New» form and the day popover) and
is seen by everyone who uses the product. A coach with consultations or a student of languages
should recognise their own case.

**Independent Test**: Go through every screen and popover listed in FR-002 and confirm the word
«class» (or «lesson») no longer appears anywhere, and «session» appears in its place.

**Acceptance Scenarios**:

1. **Given** the «+ New» curtain is open, **When** the form is shown, **Then** its fields read
   «Price per session» and «Sessions» (not «Price per class» and «Classes»).
2. **Given** a calendar with free sessions, **When** a day is clicked, **Then** the main button of
   the popover reads «Schedule session».
3. **Given** a session on a day, **When** «Cancel» is pressed, **Then** the question reads
   «Cancel session?».
4. **Given** all paid sessions of a calendar are placed on days, **When** a day is clicked, **Then**
   the popover says «All paid sessions are scheduled.».
5. **Given** the Profile popover, **When** «Delete account» is pressed, **Then** the warning reads
   «All your calendars and sessions are deleted with the account. This can't be undone.».
6. **Given** a day with a planned session on desktop, **When** a screen reader reads the pencil
   icon, **Then** it says «Edit session».

---

### User Story 2 — Friendly errors that say what to do next (Priority: P1)

When something goes wrong, the person sees a short, warm message that tells them what to do,
never blames them and never shows technical server text.

**Why this priority**: Errors are the moments when people are most likely to give up. Today some of
them are dry («Enter the amount, e.g. 750.») and some are raw server messages in technical English.

**Independent Test**: Trigger each error from the table in FR-004 and compare the text on screen
with the table, word for word, and its place with today's place.

**Acceptance Scenarios**:

1. **Given** the New calendar form, **When** «Create calendar» is pressed with Price per session
   empty or 0, **Then** «How much is one session?» appears under Price per session.
2. **Given** the New calendar form with price 75 and amount 700, **When** «Create calendar» is
   pressed, **Then** «Sessions must be a whole number — half a session won't count 🙂» appears under
   Sessions.
3. **Given** the Schedule popover, **When** To is set earlier than From, **Then** «Are you Benjamin
   Button, living backwards in time? Sorry, here time only moves forward.» appears under the From /
   To row and the button is disabled, as today.
4. **Given** Log in, **When** an email that is not confirmed yet is used, **Then** «Oops, your email
   isn't confirmed yet. Check your inbox and confirm it.» appears under Email.
5. **Given** the internet connection is lost, **When** «Schedule session» is pressed, **Then**
   «Something went wrong. Try again.» appears above the button, and no technical text is shown.

---

### User Story 3 — Texts ready in Ukrainian and German (Priority: P2)

Every new text exists in English, Ukrainian and German, so that the three-language feature (backlog
item 5) only has to switch the language, not rewrite texts.

**Why this priority**: The constitution (principle VI) requires all three languages. The interface
is shown in English until the language feature is built.

**Independent Test**: For every text in FR-002 and FR-004, the Ukrainian and German versions exist
and match the approved tables.

**Acceptance Scenarios**:

1. **Given** the list of new texts, **When** it is reviewed, **Then** each text has an English, a
   Ukrainian and a German version.
2. **Given** the Ukrainian and German translation files, **When** they are compared with the tables
   in FR-002 and FR-004, **Then** every text matches word for word.

---

### Edge Cases

- **Sessions field left empty**: E12 («Sessions must be a whole number…») also appears when Sessions
  is empty, as today the same error covers empty, not whole and less than 1.
- **Server error that mentions email or password** (E5, E6): the generic «Something went wrong. Try
  again.» appears above the main button, like E7, and no field turns red (see FR-003).
- **Profile: changing email or password fails on the server** (E19): «Something went wrong. Try
  again.» appears above «Change email» or «Save password», and the field does not turn red
  (FR-003). E18 (same email) and E4 (short password) stay under their field, as they are the
  person's input.
- **Required field left empty or email not in email format** (E24): the browser's own bubble stays;
  it is not part of this feature.
- **Shared link that is malformed or no longer works** (E23): the page shows «Something went wrong.
  Try again.» top left; a designed error page is a separate feature (backlog item 10).
- **Calendars could not load** (E22): «Something went wrong. Try again.» top left, instead of the
  curtains, as today.
- **Several sessions on one day, in «All»**: the rows still show the calendar name instead of
  «Passed» / «Planned»; only the word «class» changes where it appears.
- **Emoji in E12**: a screen reader reads the smile as part of the text; this is accepted.
- **Words outside the interface**: confirmation and reset emails sent by the login service, page
  title and texts in the repository are not covered unless they show the word «class» to people.

## Requirements *(mandatory)*

### Functional Requirements

Terminology

- **FR-001**: The interface MUST use **session** for the paid unit: English «session / sessions»,
  Ukrainian «заняття», German «Einheit / Einheiten». The words «class» and «lesson» MUST NOT appear
  in any visible text or screen-reader label.
- **FR-002**: These texts MUST change (everything else stays as it is):

  | Place | Today | New (English) | Ukrainian | German |
  |---|---|---|---|---|
  | New calendar form, field label | Price per class | Price per session | Ціна за заняття | Preis pro Einheit |
  | New calendar form, field label | Classes | Sessions | Заняття | Einheiten |
  | Schedule popover, main button | Schedule class | Schedule session | Запланувати заняття | Einheit planen |
  | Schedule popover, cancel question | Cancel class? | Cancel session? | Скасувати заняття? | Einheit absagen? |
  | Schedule popover, no free sessions | All paid classes are scheduled. | All paid sessions are scheduled. | Усі оплачені заняття заплановано. | Alle bezahlten Einheiten sind geplant. |
  | Month grid, pencil icon label | Edit lesson | Edit session | Редагувати заняття | Einheit bearbeiten |
  | Profile, delete account warning | All your calendars and classes are deleted with the account. This can't be undone. | All your calendars and sessions are deleted with the account. This can't be undone. | Усі ваші календарі та заняття буде видалено разом з акаунтом. Цю дію не можна скасувати. | Alle deine Kalender und Einheiten werden mit dem Konto gelöscht. Das lässt sich nicht rückgängig machen. |

  The Ukrainian and German texts in this table were approved by the designer on 2026-12-16.

Errors

- **FR-003**: Each error MUST appear in the same place and under the same condition as today (spec
  «Product description», table «Error messages»); only its text changes. Two exceptions, so that a
  server error never looks like the person's mistake:
  - E5 and E6 (an unknown server error that mentions email or password on Log in, Sign up, Reset
    password or New password) MUST appear above the main button, like E7;
  - E19 (Profile → Change email or Change password failed on the server) MUST appear above
    «Change email» or «Save password».
  In both cases no field turns red.
- **FR-004**: Error texts MUST be:

  | # | When | New (English) | Ukrainian | German |
  |---|---|---|---|---|
  | E1 | Log in: wrong email or password | Wrong email or password. | Невірний пароль або пошта. | Falsche E-Mail oder falsches Passwort. |
  | E2 | Log in: email not confirmed | Oops, your email isn't confirmed yet. Check your inbox and confirm it. | Упс, пошта ще не підтверджена. Загляньте в пошту й підтвердьте її. | Hoppla, deine E-Mail ist noch nicht bestätigt. Schau in dein Postfach und bestätige sie. |
  | E3 | Sign up: email already has an account | Looks like this email already has an account. Log in with it instead. | Схоже, ця пошта вже має акаунт. Увійдіть з нею. | Für diese E-Mail gibt es schon ein Konto. Melde dich damit an. |
  | E4 | Password shorter than 8 characters | Security needs a longer password. | Безпека вимагає довшого пароля. | Sicherheit braucht ein längeres Passwort. |
  | E8 | New calendar: name is empty | What shall we call this calendar? | Як назвемо календар? | Wie soll dieser Kalender heißen? |
  | E9 | New calendar: name already used | Oh, trying to make a duplicate? This calendar already exists. | Ой, ви намагаєтесь створити дубль? Такий календар уже існує. | Oh, ein Duplikat? Diesen Kalender gibt es schon. |
  | E10 | New calendar: price missing or ≤ 0 | How much is one session? | Скільки коштує одне заняття? | Wie viel kostet eine Einheit? |
  | E11 | New calendar: amount missing or ≤ 0 | How much did you pay for the pack? | Яку суму ви сплатили за пакет занять? | Wie viel hast du für das Paket bezahlt? |
  | E12 | New calendar: sessions empty, not whole or < 1 | Sessions must be a whole number — half a session won't count 🙂 | Занять має бути ціле число — половинку не зарахують 🙂 | Einheiten müssen eine ganze Zahl sein — eine halbe Einheit zählt nicht 🙂 |
  | E14 | To is equal to or before From | Are you Benjamin Button, living backwards in time? Sorry, here time only moves forward. | Ой, ви Бенджамін Баттон і живете в часі навпаки? На жаль, у нас час іде вперед. | Bist du Benjamin Button und lebst rückwärts in der Zeit? Sorry, hier läuft die Zeit nur vorwärts. |
  | E18 | Profile: new email is the current one | This is already your current email. To change it, enter a different one. | Це і є ваша поточна пошта. Якщо необхідно змінити пошту, введіть іншу. | Das ist schon deine aktuelle E-Mail. Wenn du sie ändern willst, gib eine andere ein. |
  | E5–E7, E13, E15–E17, E19–E23 | Any error reported by the server or the connection | Something went wrong. Try again. | Щось пішло не так. Спробуйте ще раз. | Etwas ist schiefgelaufen. Versuch es noch einmal. |

- **FR-005**: The interface MUST NOT show raw technical or server text to the person in any error.
- **FR-006**: Whenever the generic «Something went wrong. Try again.» is shown, the original
  technical text MUST be written to the browser console (visible only to developers). It MUST NOT be
  sent anywhere (constitution principle VII).
- **FR-007**: The hint «At least 8 characters» under Password stays as it is; only error E4 changes.

Languages and quality

- **FR-008**: All texts changed by this feature MUST exist in English, Ukrainian and German, exactly
  as in the tables of FR-002 and FR-004 (German approved by the designer on 2026-12-16).
- **FR-009**: Spec «Amount, sessions and price» (specs/002-new-calendar-calculation) MUST be updated
  in this feature to use «session» instead of «class» in all its texts (for example «Sessions»,
  «Price per session»). Only words change; its rules stay as they are.
- **FR-010**: German texts MUST address the person informally with «du» (for example «Melde dich
  damit an.»), matching the friendly tone; Ukrainian texts keep «ви», as in the designer review.
- **FR-011**: Every text changed by this feature (FR-002 and FR-004) MUST come from translation
  files, one per language (English, Ukrainian, German), and MUST NOT be written in the code
  (constitution principle VI). The interface keeps showing English; there is no language switch
  yet (backlog item 5 adds it). Texts not touched by this feature move to translation files in
  item 5.
- **FR-012**: The word **session** MUST be used everywhere, also where people never see it: the
  names in the code, in the database and in code comments, so the naming is transparent. Today
  these say «lesson» and «class». The words «lesson» and «class» MUST NOT remain as names of the
  paid unit anywhere in the project, with these exceptions:
  - the programming word `class` and the styling attribute `className` (not names of the paid unit);
  - database migration files that were already run (history: editing them changes nothing in the
    database);
  - spec «Product description» (a record of how the product worked on 2026-12-16).
- **FR-013**: Renaming in the database MUST keep every existing calendar and session, with its date,
  state and time, and every share link MUST keep working. The change is a new database migration
  file that the designer runs by hand in Supabase, with step-by-step instructions.
- **FR-014**: Each changed text MUST be checked by automated tests (constitution principle IX): the
  words in FR-002 on screen, and each error in FR-004 under its condition.

### Key Entities *(include if feature involves data)*

- **Session** (today called «lesson» in the data and «class» in the interface) — one paid unit
  placed on a day, passed or planned, with an optional start and end time; belongs to one calendar.
  Its data and rules do not change in this feature; only its name changes, in the interface, the
  code and the database.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 occurrences of «class» or «lesson» in any text a person can see or hear through a
  screen reader, on all screens and popovers.
- **SC-002**: 12 of 12 error groups in FR-004 show exactly the text in the table, in the place set by
  FR-003.
- **SC-003**: 0 errors show technical or server text.
- **SC-004**: 100% of texts changed by this feature have English, Ukrainian and German versions,
  and 100% of German texts are approved by the designer.
- **SC-005**: Everything else behaves exactly as described in spec «Product description»: no screen,
  rule or position of a message changes, except the position of E5, E6 and E19 (FR-003).
- **SC-006**: 0 names of the paid unit with «lesson» or «class» remain in the code and the database.
- **SC-007**: After the change, 100% of existing calendars and sessions are still shown with the same
  counters and days, and every existing share link opens.

## Assumptions

- The interface stays English-only until the three-language feature (backlog item 5); this feature
  prepares the Ukrainian and German texts but does not add a language switch.
- Emails sent by the login service (confirmation, password reset) contain no word «class» today and
  are out of scope.
- The database change (FR-013) is short and is run while nobody else uses the product; a brief
  moment when the site shows «Something went wrong. Try again.» between the database change and the
  new site version is acceptable.
- Spec «Product description» stays a record of how the product worked on 2026-12-16 and is not
  rewritten.

## Clarifications

### Session 2026-12-16

- Q: Should this feature already move its texts into translation files, or only change the English
  texts in place and leave the move to item 5? → A: Move the texts of this feature into translation
  files (English, Ukrainian, German) now; the interface stays English until item 5 (FR-011).
- Q: Should internal names that people never see («lesson», «class» in the code and the database)
  also be renamed to «session»? → A: Yes, rename everywhere, including the database: naming must be
  transparent (FR-012, FR-013).
- Q: Where should «Something went wrong. Try again.» appear when an unknown server error mentions
  email or password (E5, E6)? → A: Above the main button, like E7; no field turns red (FR-003).
- Q: Should German texts address the person with «du» or «Sie»? → A: «du» — friendly, matching the
  tone (FR-010).
- Q: Should the original technical error text be kept where only a developer sees it? → A: Yes, in
  the browser console only; never sent anywhere (FR-006).
- Q: Should spec «Amount, sessions and price» be updated to «session» in this feature? → A: Yes, now;
  words only, its rules stay (FR-009).
- Q: Are the proposed German texts and the new Ukrainian labels approved? → A: Yes, as proposed
  (2026-12-16); they are now in the tables of FR-002 and FR-004.
- Q: Where should «Something went wrong. Try again.» appear when changing email or password in the
  Profile fails on the server (E19)? → A: Above «Change email» or «Save password»; no field turns
  red, as on the log-in screens (FR-003).
