# Feature Specification: New calendar — linking Amount, Sessions and Price per session

**Feature Branch**: `002-new-calendar-calculation` (to be created before implementation)

**Created**: 2026-12-16

**Status**: Ready for implementation

**Input**: User description: "New calendar form: new rules linking Amount, Sessions and Price per
session. 1. When any two of the three fields are filled, the third is calculated automatically.
2. Changing Sessions recalculates Price per session; Amount stays. 3. Changing Price per session
recalculates Sessions; Amount stays. 4. Price per session may be fractional, shown with up to two
decimals (750 / 7 = 107.14), no popup. 5. Sessions must always be a whole number. If the calculation
gives a fraction, a popup «Sessions don't divide evenly» opens … one primary button Apply; a close icon.
Closing keeps only the field the user filled first and clears the other two. This replaces the
current rules. Follow the constitution: design system components only, translations, keyboard and
WCAG AA, tests."

> **Replaces** the calculation rules of the New calendar form described in
> [001 baseline, S6](../001-baseline-current-behaviour/spec.md#s6-new-calendar-form-curtain--new).
> Everything else in the form (Name, Currency, Paid on, the other validation messages, saving)
> stays as it is.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — The third number fills itself in (Priority: P1)

The person creating a calendar knows two of the three numbers (for example, what they paid and how
many sessions they got). They type those two and the third appears by itself.

**Why this priority**: This is the core of the change; every new calendar goes through it.

**Independent Test**: In an empty form, try each pair of fields and check the third.

**Acceptance Scenarios**:

1. **Given** an empty form, **When** Amount 750 and Sessions 10 are typed, **Then** Price per session
   shows 75.
2. **Given** an empty form, **When** Amount 750 and Sessions 7 are typed, **Then** Price per session
   shows 107.14 and no popup opens.
3. **Given** an empty form, **When** Price per session 75 and Sessions 10 are typed, **Then** Amount
   shows 750.
4. **Given** an empty form, **When** Amount 750 and Price per session 75 are typed, **Then** Sessions
   shows 10.

---

### User Story 2 — Changing one number keeps the amount (Priority: P1)

All three fields are filled. The person corrects Sessions or Price per session; the amount they paid
stays, and the other number follows.

**Why this priority**: The amount is what was really paid; it should not move by itself.

**Independent Test**: With 750 / 10 / 75 filled, change Sessions, then Price per session.

**Acceptance Scenarios**:

1. **Given** Amount 750, Sessions 10, Price 75, **When** Sessions is changed to 12, **Then** Price
   per session becomes 62.5 and Amount stays 750.
2. **Given** Amount 750, Sessions 10, Price 75, **When** Price per session is changed to 50, **Then**
   Sessions becomes 15 and Amount stays 750.
3. **Given** Amount 750, Sessions 10, Price 75, **When** Amount is changed to 900, **Then** Price
   per session stays 75 and Sessions becomes 12.
4. **Given** Amount 750, Sessions 10, Price 75, **When** Amount is changed to 800, **Then** the
   «Sessions don't divide evenly» popup opens (800 / 75 = 10.667 sessions).

---

### User Story 3 — «Sessions don't divide evenly» when sessions would not be whole (Priority: P1)

The calculation would give a fractional number of sessions (750 / 80 = 9.375). Instead of saving a
wrong number, a popup «Sessions don't divide evenly» shows the exact result, offers the nearest whole number of
sessions and lets the person choose what to keep: the amount or the price.

**Why this priority**: Sessions must always be a whole number; without this the form can't be
completed for prices that don't divide the amount.

**Independent Test**: Type Amount 750 and Price per session 80; complete the popup with each option;
then close it with the close icon.

**Acceptance Scenarios**:

1. **Given** Amount 750, **When** Price per session 80 is entered, **Then** the popup «Sessions don't
   divide evenly» opens with the question «Sadly, maths isn't on your side: 750 ÷ 80 = 9.375
   sessions. We rounded to 9. Keep it, or enter your own?», inputs Price per session 80, Sessions 9, Amount 750, and two options: «Keep
   amount 750 — price becomes 83.33» and «Keep price 80 — amount becomes 720».
2. **Given** the popup, **When** Sessions is changed to 10, **Then** the options read «Keep amount
   750 — price becomes 75» and «Keep price 80 — amount becomes 800».
3. **Given** «Keep amount» is chosen, **When** Apply is pressed, **Then** the popup closes and the
   form shows Amount 750, Sessions 9, Price per session 83.33.
4. **Given** «Keep price» is chosen, **When** Apply is pressed, **Then** the form shows Amount 720,
   Sessions 9, Price per session 80.
5. **Given** the person first typed Amount and then Price per session, **When** the popup is closed
   with the close icon (or Esc), **Then** the form keeps Amount 750 and Price per session and Sessions
   are empty.
6. **Given** Amount 750, Sessions 10, Price 75, **When** Price per session is changed to 80, **Then**
   the same popup opens (rule 3 would give 9.375 sessions).

---

### User Story 4 — Keyboard and screen reader (Priority: P2)

A person who uses only the keyboard, or a screen reader, can fill the three fields and complete or
close the popup.

**Why this priority**: Constitution principle V (WCAG 2.2 AA) applies to all new work.

**Independent Test**: Complete User Story 3 with the keyboard only and with a screen reader on.

**Acceptance Scenarios**:

1. **Given** the popup opens, **Then** focus moves into it, the question is announced, and Tab
   stays inside the popup until it closes.
2. **Given** the popup, **When** Esc is pressed, **Then** it behaves like the close icon.
3. **Given** the popup closes (Apply or close), **Then** focus returns to the form field the person
   was in.
4. **Given** the two options, **Then** they can be chosen with the arrow keys and are announced with
   their full text.

---

### Edge Cases

- **Exact division**: 750 / 75 = 10 → Sessions 10, no popup.
- **Price with many decimals**: 1000 / 3 = 333.33 shown; no popup (only Sessions must be whole).
- **Rounding to nearest**: 9.375 → 9; 9.5 → 10 (half goes up).
- **Rounding to zero**: 750 / 1000 = 0.75 → 1; 50 / 1000 = 0.05 → the pre-filled Sessions is 1,
  because a calendar has at least 1 session.
- **Popup numbers that already match**: if in the popup Sessions × Price per session equals Amount
  (e.g. 10 × 75 = 750), there is nothing to choose: both options would give the same result, so the
  choice is not shown and Apply takes the numbers as they are.
- **Popup with an invalid input**: Sessions not a whole number ≥ 1, or Amount / Price per session not
  above 0 → the error shows under that input in the popup, the options show no result, and Apply is
  disabled.
- **Sessions typed directly as a fraction** (e.g. 9.5) in the form: no calculation happened, so no
  popup; on «Create calendar» the existing Sessions error appears (baseline E12).
- **Clearing a field**: if one of the two filled fields is emptied, the calculated third field is
  emptied as well; nothing is calculated from one field.
- **Decimal comma**: «37,5» is read as 37.5, as today.
- **Which field was «filled first»**: the first of the three fields the person typed a value into
  since the form was opened (or since the last close of the popup).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When exactly two of Amount, Sessions and Price per session hold a valid number, the form
  MUST calculate the third when the person leaves the field they typed in (Tab, click elsewhere, or
  pressing «Create calendar»), never while they are still typing: Amount = Sessions × Price; Price = Amount ÷ Sessions; Sessions = Amount ÷
  Price.
- **FR-002**: When all three are filled and the person changes Sessions, the form MUST recalculate
  Price per session and keep Amount.
- **FR-003**: When all three are filled and the person changes Price per session, the form MUST
  recalculate Sessions and keep Amount.
- **FR-004**: When all three are filled and the person changes Amount, the form MUST keep Price per
  session and recalculate Sessions (which can open the popup, FR-006).
- **FR-005**: Price per session MAY be fractional; it MUST be shown with at most two decimals, without
  trailing zeros (107.14, 62.5, 75), and MUST NOT open the popup.
- **FR-006**: Sessions MUST always be a whole number. When a calculation gives a fractional number of
  sessions, the form MUST NOT put the fraction into Sessions and MUST open the «Sessions don't divide evenly»
  popup. The popup opens when the person leaves the field they changed (Tab, click elsewhere), never
  while they are still typing.
- **FR-007**: The popup MUST show the question with the exact result to as many decimals as needed
  (up to 3) and the rounded number, worded as in the texts table below.
- **FR-008**: The popup MUST show editable inputs Price per session, Sessions and Amount (always in
  the order of the form, spec [«Order and date in the new calendar form»](../007-form-order-and-date/spec.md)), prefilled
  with the entered values and Sessions rounded to the nearest whole number (half up, at least 1).
- **FR-009**: The popup MUST offer two options, «Keep amount <A> — price becomes <A ÷ C>» and «Keep
  price <P> — amount becomes <C × P>», recalculated every time an input in the popup changes.
  When the popup opens, «Keep amount» is selected.
- **FR-010**: The popup MUST have one primary (black) button «Apply» and a close icon; Apply writes
  the chosen result into the form's three fields and closes the popup.
- **FR-011**: Closing the popup (close icon or Esc) MUST keep only the field the person filled first
  and clear the other two.
- **FR-012**: The popup MUST be fully usable by keyboard and screen reader as in User Story 4, and
  meet WCAG 2.2 AA contrast.
- **FR-013**: All new texts (popup title, question, input labels, options, Apply, close label, any
  new error) MUST come from translation files in English, Ukrainian and German.
- **FR-014**: The popup and the option choice MUST be built from design system components; any
  component the design system doesn't have yet MUST be added to it first (see Dependencies).
- **FR-015**: The calculation rules MUST be covered by logic tests, and the popup flow (open, choose,
  apply, close) by screen tests, before merging.
- **FR-016**: Everything else in the New calendar form MUST stay as in the baseline (Name, Currency,
  Paid on, other validation messages, saving).

### New interface texts (approved by the designer 2026-12-16)

English is from the designer's review. `{…}` are numbers filled in by the form. The option text
«Keep amount <A> — price becomes <A ÷ C>» shows on two lines: label and result.

| Key | English | Ukrainian | German |
|---|---|---|---|
| Amount label | Amount | Сума | Betrag |
| Popup title | Sessions don't divide evenly | Заняття не ділиться націло | Einheiten gehen nicht auf |
| Question | Sadly, maths isn't on your side: {amount} ÷ {price} = {exact} sessions. We rounded to {sessions}. Keep it, or enter your own? | На жаль, математика не на твоєму боці: {amount} ÷ {price} = {exact} занять. Ми округлили до {sessions}. Залишити так чи в тебе свій варіант? | Leider ist die Mathematik nicht auf deiner Seite: {amount} ÷ {price} = {exact} Einheiten. Wir haben auf {sessions} gerundet. So lassen oder eigene Zahl eingeben? |
| Option 1 label | Keep amount {amount} | Залиш суму {amount} | Betrag {amount} behalten |
| Option 1 result | price becomes {price} | ціна стане {price} | Preis wird {price} |
| Option 2 label | Keep price {price} | Залиш ціну {price} | Preis {price} behalten |
| Option 2 result | amount becomes {amount} | сума стане {amount} | Betrag wird {amount} |
| Button | Apply | Застосувати | Übernehmen |
| Close icon label | Close | Закрити | Schließen |

Input labels in the popup reuse «Price per session» and «Sessions» (spec «Session and friendly
errors»); errors under the popup inputs reuse E10, E11, E12. A missing result shows «—».

### Key Entities

- **Calendar (pack)**: unchanged. Sessions and Amount are saved as today; Price per session is still
  not saved — it only links the two in the form.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of cases where two of the three fields are valid, the third is shown without
  any extra action.
- **SC-002**: It is impossible to create a calendar with a fractional number of sessions (0 such
  calendars).
- **SC-003**: A person can resolve «Sessions don't divide evenly» in under 20 seconds with one choice and one
  press of Apply.
- **SC-004**: The whole flow, including the popup, can be completed with the keyboard only, and
  every text and control meets WCAG 2.2 AA contrast.
- **SC-005**: The popup shows correctly in English, Ukrainian and German with no hard-coded text.

## Assumptions

- «Changing» a field means the person types a new value into a field that already had one.
- Rules 2 and 3 apply only when all three fields are filled; with two filled, rule 1 applies.
- Calculated Amount is shown with at most two decimals, like Price per session.
- Option results in the popup use the same rounding as the form (two decimals for money).
- The popup has the look of the existing popovers (white, 1px black border, header with close icon),
  but it is a dialog over the form, not anchored to a field.

## Dependencies

- **Design system** (principle II): the Dialog over a Scrim and the single-choice Option (look B)
  were added to the Figma file «Design system» on 2026-12-16 (plugin «Stillgot Kit — Dialogs»);
  `docs/design-system.md` describes them.
- **Translations** (principle VI): the translation files exist since spec «Session and friendly
  errors»; this feature adds its texts in English, Ukrainian and German.
- **Tests** (principle IX): Vitest and Playwright exist since spec «Session and friendly errors»;
  this feature adds its own logic and screen tests.
- **CLAUDE.md** has the design decision «Price per session is never changed automatically; if it
  wasn't typed, it follows amount ÷ sessions». FR-002 replaces it; CLAUDE.md is updated together with
  this change.

## Clarifications

### Session 2026-12-16

- Q: When all three are filled and Amount changes, which number follows? → A: Price per session
  stays; Sessions is recalculated (may open «Sessions don't divide evenly»).
- Q: When does «Sessions don't divide evenly» open? → A: When the person leaves the field they changed.
- Q: Which option is selected when the popup opens? → A: «Keep amount».
- Q: When is the third number calculated? → A: When the person leaves the field (Tab, click
  elsewhere); pressing «Create calendar» counts as leaving it. Nothing changes while typing
  (research R2).
- The designer approved the edge cases proposed in this spec: matching numbers in the popup (no
  choice shown), invalid popup input (error under it, Apply disabled), rounding to at least 1
  session, clearing a field clears the calculated one, a fraction typed directly into Sessions shows
  the existing Sessions error on «Create calendar».

### Designer review 2026-12-16

- The popup question uses the friendly text above (decided by the designer), replacing «… — not a
  whole number. Is everything entered correctly?» in User Story 3 and FR-007.
- A fraction typed directly into Sessions shows under the field: «Sessions must be a whole number —
  half a session won't count 🙂».
- The paid unit is called **session** across the product (see 001, Designer review, and spec
  «Session and friendly errors»); texts of this feature use this word.
- Look of the single choice in the popup (designer, 2026-12-16, from a draft): no round or square
  marker. The two options are rows in one 1px black frame; the chosen row is black with white text
  (like a planned day), the other white. No result (an input has an error): both rows `passed` fill,
  `muted` text. Keyboard focus: 1px black outline around the row. The designer adds it and the popup
  to the Figma «Design system» before planning. Done 2026-12-16: Option (look B), Scrim and the
  dialog are in the Figma «Design system» (plugin «Stillgot Kit — Dialogs»).
- The popup title is «Sessions don't divide evenly» (UK «Заняття не ділиться націло», DE «Einheiten
  gehen nicht auf»), replacing «Check the numbers»: it says why the popup opened.
- Ukrainian texts of the popup address the person with «ти» («Залиш суму…», «в тебе свій
  варіант?»), like the German «du». The designer approved the UK and DE texts in the table above.
- Contrast of the «No result» option rows (`muted` on `passed`, 3.16:1) stays as it is (designer,
  2026-12-16): in that state the choice cannot be applied (Apply is disabled), so the rows are
  inactive.

