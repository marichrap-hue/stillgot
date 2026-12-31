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
  shown and saved as the current day, worked out when the form is drawn. The form is drawn again when
  its curtain opens and, through `useOnReturn`, when the person returns to the tab.
- **Rationale**: no copy of today's date that could become old (FR-007); changed and cleared are never
  overwritten. What is saved is exactly what is shown. After a calendar is created the form is replaced
  by a fresh one (spec «New calendar form opens empty»), so the date is «not touched» again (FR-008).
- **Alternatives considered**: putting today's date in once at the start (yesterday's date on a page left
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

- **Decision**: the browser's own date field, as today; no separate «clear» button.
- **Finding**: in Chromium the date is cleared from the keyboard.
- **Not verified**: Safari on Mac and iPhone. The «reset» of the iPhone date picker may bring back the
  prefilled date instead of clearing it. It is checked in the iOS Simulator during implementation; if
  clearing does not work there, FR-006 needs a design decision from Maryna before release.
