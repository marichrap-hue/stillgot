# Research: Order and date in the new calendar form

## R1. One order for the form, the dialog and the checks

- **Decision**: a list `NUMBER_FIELDS = ['price', 'sessions', 'amount']` in `src/validateNewPack.ts`. The
  form and the dialog draw their fields by going through it; the checks run through it; the dialog puts
  the first focus on its first item.
- **Rationale**: «changes in the form, changes in the dialog» (FR-004) then holds by construction.
  `packNumbers.ts` already imports from this file, so no circular import appears.
- **Alternatives considered**: writing the order out in both places and guarding it with a test (two
  places to change); sharing one component for the fields (form and dialog differ in layout, width and
  errors).

## R2. The order of calculation is not the order of the fields

- **Decision**: the internal list in `packNumbers.ts` and the order in which «Create calendar» leaves the
  fields (amount, price, sessions) stay as they are.
- **Rationale**: they are part of the calculation rules, which must not change (FR-009).

## R3. Layout

- **Decision**: a grid of two columns: Price | Sessions, Amount | Currency. The right column keeps the
  present width of Sessions and Currency, the left one takes the rest. Source order equals visual order.
- **Rationale**: single fields look as before, and the two rows line up.

## R4. Today's date

- **Decision**: the form stores «not touched» or the person's value (which may be empty). «Not touched» is
  shown and saved as today, which `Calendars` in `src/App.tsx` keeps and renews each time the person
  comes back: a curtain is opened, the tab is returned to, a calendar is deleted.
- **Rationale**: today's date does not become old (FR-007); changed and cleared are never
  overwritten. What is saved is exactly what is shown. After a calendar is created the form is replaced
  by a fresh one (spec «New calendar form opens empty»), so the date is «not touched» again (FR-008).
- **Alternatives considered**: working out the date while the form is drawn (the linter forbids it: drawing
  must not depend on the clock); putting today's date in once at the start (yesterday's date on a page left
  open); a timer at midnight (not needed).
- The day is put together from the device's local year, month and day, not through `toISOString`, which
  gives the UTC day: at night in Kyiv or Berlin that is still yesterday.

## R5. Empty required fields

- **Finding** (checked in Chromium on 2026-12-31): an empty Sessions or Amount is stopped by the browser's
  own hint, before the product's checks. The hint goes to the first empty field in source order: Amount
  today, Sessions after the change. The product's texts appear for wrong values such as 0.
- **Decision**: leave it as is. The next feature, «Calendar without a payment», replaces this moment with
  its own dialog.

## R6. Clearing the date

- **Decision**: a cross and a calendar icon side by side at the right edge of the field, as in the date
  field of MUI. The browser's own icon is hidden; the calendar that opens is still the browser's.
- **Rationale**: clearing day, month and year one by one with the keyboard is not something a person finds
  (designer's check in Safari, 2026-12-31). The cross takes one press and works the same everywhere.
- **Looked at**: MUI (cross and calendar together), Mantine (cross and arrow together), Ant Design (one icon,
  the cross replaces the calendar); products in Lazyweb: Asana and Todoist (cross right after the date).
- After clearing, the focus goes to the calendar icon, not into the date: on a phone, focus in a date
  field may open the picker by itself.
- Checked by the designer in Safari on Mac on 2026-12-31: both icons work. A real iPhone is not checked yet.
- Firefox has no way to hide its own icon: the edge of the field that holds it is clipped (src/index.css). Checked in
  Firefox 162 on 2026-12-31; with the keyboard its hidden icon is still one extra Tab stop.
