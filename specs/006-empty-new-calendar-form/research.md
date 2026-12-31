# Research: New calendar form opens empty

## R1. How the form is emptied

- **Decision**: replace the whole «+ New» content with a fresh one by changing its React `key`, not
  by setting each field to empty.
- **Rationale**: a fresh form is by definition what a new user sees: empty fields, no error, no
  dialog, the profile's currency (FR-001 – FR-003). A field added later is covered without extra code.
  It also clears a half-typed date, which the browser keeps inside the date field and React does not
  see. The key goes on the content of the curtain, so on a phone it also opens from the top.
- **Alternatives considered**: resetting every value after saving (easy to forget a field; misses
  the half-typed date).

## R2. When the form is emptied

- **Decision**: at the next opening of «+ New», in the same render, before anything is drawn. After
  creating, the app only remembers that a calendar was created.
- **Rationale**: the closing form is not touched at all, so nothing can be seen disappearing (FR-005),
  whatever the speed of the device. Opening «+ New» again in the middle of the animation works by the
  same rule. No timing to keep in step with the 500 ms animation.
- **Alternatives considered**: right after saving (the values vanish while the curtain closes);
  after the animation, by a timer or its end event (depends on the duration, and the event does not
  come if the animation is interrupted).

## R3. What counts as «opening»

- **Decision**: any moment when «+ New» becomes the open curtain, not only a click on it. The check
  sits where `Calendars` works out which curtain is open.
- **Rationale**: «+ New» also opens by itself, when the last calendar is deleted. With a check on the
  click only, the old values would show there.

## R4. When a calendar counts as created

- **Decision**: in the existing `onCreated`, together with opening the new calendar. It is called only
  after a successful save, so failed checks and failed saving never empty the form (FR-004).

## R5. Testing

- **Decision**: Playwright only, desktop and mobile. The mock now adds a created calendar to its list,
  so the new calendar really opens, as in the product.
- **Rationale**: the behaviour is about what a person sees when curtains switch; there is no separate
  logic to unit-test. That the closing form keeps its values is checked in the closed curtain right
  after the switch starts.
