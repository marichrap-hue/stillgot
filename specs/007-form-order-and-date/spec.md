# Feature Specification: Order and date in the new calendar form

**Feature Branch**: `007-form-order-and-date` (code); this document lives on `spec-kit`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "The «+ New» form, item 22 in docs/roadmap.md. Order of the fields: Name;
Price per session and Sessions in one row; Amount and Currency in one row below; then Paid on. The
dialog «Sessions don't divide evenly» has the same order (price, sessions, amount) and always takes it
from the form: when it changes in the form, it changes in the dialog. Paid on is filled with today's
date from the start; the person can change or clear it, because the date belongs to the payment, not to
the calendar: a calendar can be created before it is paid. After a calendar is created the form is empty
again, with today's date. Calculations and texts do not change." (translated from Ukrainian)

> **Source of decisions.** The designer's review of «New calendar form opens empty» on 2026-12-31:
> having Amount before Sessions is frustrating, and the payment date is usually today. The
> layout, the shared order and the rule for the date are hers.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Fields in the order people think (Priority: P1)

A person buys a pack: they know what one session costs and how many sessions they take. They fill in
the price and the number of sessions side by side, and the amount below follows from them.

**Why this priority**: The present order (price, amount, sessions) makes the person stop and look for
the right field in the part of the form they fill in most carefully.

**Independent Test**: Open «+ New»: the fields stand and are reached with the Tab key in the new order;
price and sessions give the amount as before.

**Acceptance Scenarios**:

1. **Given** the «+ New» form, **When** it is opened, **Then** it shows, top to bottom: Name; Price per
   session (left) and Sessions (right); Amount (left) and Currency (right); Paid on; «Create calendar».
2. **Given** the same form, **When** the person moves with the Tab key, **Then** the order is Name, Price
   per session, Sessions, Amount, Currency, Paid on, «Create calendar».
3. **Given** price 75 and sessions 10, **When** the person leaves Sessions, **Then** Amount becomes 750.
4. **Given** only the price is filled besides the name, **When** «Create calendar» is pressed, **Then** the
   browser's own hint about an empty field points to Sessions, the first empty field from the top, not to
   Amount.
5. **Given** both Sessions and Amount hold 0, **When** «Create calendar» is pressed, **Then** the error stands
   under Sessions.

---

### User Story 2 — The payment date is already there (Priority: P1)

A person has just paid and creates the calendar. Paid on already shows today, so there is nothing to
do. If they paid on another day, they change the date; if they have not paid yet, they clear it.

**Why this priority**: Most calendars are created on the day of payment; choosing today by hand every
time is needless work.

**Independent Test**: Open «+ New»: Paid on shows today. Create one calendar as it is, one with another
date and one with the date cleared: the first shows today, the second the chosen date, the third none.

**Acceptance Scenarios**:

1. **Given** today is 31 December 2026, **When** «+ New» is opened, **Then** Paid on shows 31.12.2026.
2. **Given** the date is not touched, **When** the calendar is created, **Then** its Paid badge shows
   31.12.26.
3. **Given** the person chose 28 December, **When** the calendar is created, **Then** the badge shows
   28.12.26.
4. **Given** a date is in the field, **When** the person presses the cross, **Then** the field is empty and the
   cross is gone; only the calendar icon stays.
5. **Given** the person cleared the date, **When** the calendar is created, **Then** it is created without
   a payment date, and the badge shows only the number of paid sessions.
6. **Given** the person changed or cleared the date, **When** they look into another calendar and return
   to the form, **Then** the date is as they left it: today is not put back.
7. **Given** a calendar was just created, **When** «+ New» is opened again, **Then** Paid on shows today
   and the other fields are as in spec «New calendar form opens empty».

---

### User Story 3 — The dialog follows the form (Priority: P2)

When the sessions don't divide evenly, the dialog shows the same three numbers in the same order as the
form, so the person recognises them at once.

**Why this priority**: The dialog is rarer than the form, but a different order there would bring the
frustration back.

**Independent Test**: Enter price 80 and amount 750, leave the field: the dialog shows Price per session,
Sessions, Amount.

**Acceptance Scenarios**:

1. **Given** the dialog is opened, **Then** its fields are Price per session, Sessions, Amount, on the
   screen and with the Tab key; the focus starts on the first one.
2. **Given** the order of these fields is ever changed in the form, **When** the dialog is opened, **Then**
   it shows the changed order without a separate change to the dialog.

---

### Edge Cases

- **Page left open overnight**: a date the person has not touched is today's date when they come back to
  the form, not yesterday's. A date they changed or cleared stays.
- **Which «today»**: the date on the person's device, as everywhere in the product.
- **Phone**: the same two rows of two fields; long error texts wrap inside the screen.
- **A failed check or a failed save**: the date stays as it is, like every other field.
- **Calendars created earlier**: unchanged; those without a payment date stay without it.
- **Order of the curtains**: the rule is unchanged (by payment date, without a date last). A calendar
  created with today's date therefore stands among the dated ones.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The form MUST show its fields in this order: Name; Price per session and Sessions in one
  row; Amount and Currency in the next row; Paid on; the button «Create calendar».
- **FR-002**: The order for the keyboard and screen readers MUST be the same as on the screen.
- **FR-003**: On «Create calendar» the checks MUST run in the order of the form (name, price, sessions,
  amount), so that the one error shown belongs to the first wrong field from the top.
- **FR-004**: The dialog «Sessions don't divide evenly» MUST show price, sessions and amount in the order
  of the form, and both MUST take this order from one shared place.
- **FR-005**: In a new form Paid on MUST hold today's date by the device's clock.
- **FR-006**: The person MUST be able to change the date to any other or clear it. A calendar with a
  cleared date MUST be created without a payment date.
- **FR-007**: A date the person changed or cleared MUST stay as they left it until a calendar is created.
  An untouched date MUST be the current day whenever the person comes back to the form.
- **FR-008**: After a calendar is created, the next form MUST hold today's date; the other fields follow
  spec «New calendar form opens empty».
- **FR-009**: Calculations, visible texts (including the hint «Optional») and the look of the other fields
  MUST stay as they are. No new colour.
- **FR-010**: All of the above MUST work on desktop and on mobile.
- **FR-011**: Earlier specs MUST be updated where they describe the old order or an empty date: «Product
  description», «Amount, sessions and price», «New calendar form opens empty».

- **FR-012**: Paid on MUST have two icons side by side at its right edge: a cross that clears the date, shown
  only while there is a date, and a calendar that opens the browser's date picker, always shown. Both MUST
  work with the mouse, by touch and with the keyboard, and look the same in every browser (the browser's
  own icon is hidden). Pattern: the date field of MUI, chosen by the designer on 2026-12-31.
- **FR-013**: The names of both icons for screen readers MUST come from the translation files:

| Icon | EN | UK | DE |
|---|---|---|---|
| Cross | Clear date | Стерти дату | Datum löschen |
| Calendar | Choose date | Вибрати дату | Datum wählen |

### Key Entities

- **Payment date**: belongs to the payment, not to the calendar. Optional: no date means the pack is not
  paid yet or the date was not given.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A calendar paid today is created without a single action in the date field.
- **SC-002**: The order of price, sessions and amount is identical in the form and in the dialog in 100%
  of cases, on the screen and with the keyboard.
- **SC-003**: 0 dates changed or cleared by the person are replaced by today's date.
- **SC-004**: The same numbers give the same results as before the change.

## Assumptions

- The dialog keeps its layout: three fields in one row on a wide screen, one under another on a phone.
- The dialog has no currency, as today.
- Placing the fields one under another on a phone stays in roadmap item 15 (mobile experience).
- No visible text changes; the translation files get only the names of the two icons (FR-013).
- Empty required fields are caught by the browser's own hint, in the browser's language, as today; the
  product's error texts appear for wrong values (0, text, a taken name). This feature does not change it.
- Creating a calendar without the amount and the number of sessions is the next feature, «Calendar without
  a payment» (roadmap); here they stay required.
