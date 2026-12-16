# Research: Amount, sessions and price

## R1. Where the rules live

- **Decision**: one pure module `src/packNumbers.ts`. It takes the form's three values plus two
  facts — which field the person filled first, and which field was calculated — and an event
  («Amount changed to 800», «Sessions left», «popup applied with keep price»…), and returns the new
  values and, when needed, the numbers for the popup. `NewPack.tsx` only passes events in and shows
  what comes out.
- **Rationale**: every rule and edge case of the spec becomes a short unit test; the screen tests
  only check the wiring.
- **Alternatives considered**: keeping the rules inside the form component, as today (hard to test,
  the current code already mixes «typed» and «calculated» price).

## R2. When the third number is calculated — **confirmed by the designer 2026-12-16**

- **Decision**: when the person **leaves the field** (Tab, click elsewhere) — the same moment the
  popup opens (FR-006). Example: Amount 750 typed, Sessions 10 typed → on leaving Sessions, Price
  shows 75.
- **Rationale**: one moment for every result; no jumping numbers while typing (typing «800» into
  Amount would otherwise pass through 8 and 80 and recalculate Sessions three times); a fraction is
  never shown even for a moment.
- **Alternative**: as you type (today's behaviour) for whole results, and only the popup on leaving.
  Then, while the result would be a fraction, Sessions has to be shown empty until the field is left.
- **Note**: pressing «Create calendar» while still in a field also counts as leaving it.

## R3. «Filled first» and «calculated»

- **Decision**: the form remembers (a) the first of the three fields the person typed into since the
  form opened or the popup was closed (FR-011), and (b) which field holds a calculated value
  (edge case «clearing a field»: if one of the two typed fields is emptied, the calculated one is
  emptied too).
- With all three filled, a change follows FR-002–FR-004 whatever was typed or calculated before
  (Sessions → Price follows; Price → Sessions follows; Amount → Sessions follows).

## R4. The dialog

- **Decision**: native `<dialog>` opened with `showModal()`. The browser makes the page behind inert,
  keeps Tab inside, closes on Esc (`cancel` event → our «close» rule, FR-011). The Scrim is its
  `::backdrop` (`ink` at 25%). Look: as the Figma component — white, 1px black border, header
  «Sessions don't divide evenly» + Close, body under a black line; centred; 448px wide on desktop,
  screen width minus 48px on the phone, fields one under another there.
- On open, focus goes to the first field of the dialog (Amount) and the question is the dialog's
  description (`aria-describedby`), so it is announced. On close (Apply, Close, Esc) focus returns to
  the form field the person had left.
- **Alternatives considered**: a positioned popover like Profile (no focus trap, page behind stays
  usable — fails US4).

## R5. The single choice (Option, look B)

- **Decision**: two native `<input type="radio">` in a `fieldset`, visually hidden; each `label` is the
  row: label text («Keep amount 750») and result («price becomes 83.33»). Chosen — `bg-ink
  text-paper`; not chosen — white; no result — `bg-passed text-muted`; keyboard focus — 1px black
  outline 2px around the row. Rows share one 1px black frame (no double line between them).
- **Rationale**: arrow keys and announcements come from the browser (US4 scenario 4).

## R6. Texts with numbers

- **Decision**: `t(key, values)` fills `{name}` placeholders, e.g. `checkNumbers.keepAmount` =
  «Keep amount {amount}». New keys: `newCalendar.amount` (the «Amount» label, today hard-coded),
  `checkNumbers.title`, `.question`, `.keepAmount`, `.priceBecomes`, `.keepPrice`, `.amountBecomes`,
  `.apply`, `.close`. Field labels in the dialog reuse `newCalendar.amount`,
  `newCalendar.pricePerSession`, `newCalendar.sessions`; errors reuse E10, E11, E12.
- **Note**: the spec's option text «Keep amount <A> — price becomes <A ÷ C>» is shown on two lines
  (label and result), as in the Figma Option; read together they are the same sentence.
- The texts table in the spec gets EN / UK / DE columns; `tests/unit/locales.test.ts` checks every
  key word for word, as for the earlier features.

## R7. Numbers

- **Decision**: money (Amount, Price) — rounded to 2 decimals, no trailing zeros (750, 62.5, 107.14),
  as today. The popup question — the exact sessions result to at most 3 decimals (9.375, 10.667).
  Rounding of Sessions in the popup — nearest whole, half up, at least 1. Decimal comma is read as a
  dot. «Whole» is checked on the exact division (a tiny tolerance for floating point: 0.1 × 3).
- **Matching numbers** (Sessions × Price equals Amount after rounding to cents): no choice shown,
  Apply takes the numbers as they are.

## R8. Database

- **Decision**: no change. The form saves `name, total, amount, currency, paid_on` as today; Price
  per session is still not saved.

## R9. Tests

- **Unit**: `tests/unit/pack-numbers.test.ts` — every scenario of US1–US3 and every edge case;
  `tests/unit/i18n.test.ts` — placeholders; `tests/unit/locales.test.ts` — the new texts.
- **Screen**: `tests/e2e/sessions-divide.spec.ts` — the form fills the third number, the dialog
  opens on leaving a field, choose / Apply / Close / Esc, errors in the dialog, focus and Tab stay
  inside, phone layout. Existing form tests (`errors.spec.ts`, `layout.spec.ts`) keep passing.
