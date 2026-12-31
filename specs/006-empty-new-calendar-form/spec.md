# Feature Specification: New calendar form opens empty

**Feature Branch**: `006-empty-new-calendar-form` (code); this document lives on `spec-kit`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "The «+ New» form opens empty after a calendar is created (item 7 in
docs/roadmap.md). The currency goes back to the one chosen in the profile. If no calendar was
created, what was typed stays. The clearing is not visible during the animation." (translated from
Ukrainian)

> **Source of decisions.** Designer's review note 3 in spec «Product description»: «After creating,
> the form is fully empty the next time it opens». The three rules in the input were set by the
> designer on 2026-12-31. Nothing else changes: same fields, looks, texts, checks and calculations.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — The next calendar starts from an empty form (Priority: P1)

A person creates a calendar, and it opens. Later they open «+ New» to add another one. The form is
empty and ready for the new calendar; nothing from the previous one is left in it.

**Why this priority**: Today the form still holds the previous calendar's name, numbers, currency and
date. The person has to delete them by hand, or creates a calendar with the previous one's numbers.
This is the whole feature.

**Independent Test**: Create a calendar with every field filled, then open «+ New»: all fields are
empty and the currency is the profile's default.

**Acceptance Scenarios**:

1. **Given** the calendar «Yoga» was just created with a price, amount, sessions and payment date,
   **When** «+ New» is opened again, **Then** Name, Price per session, Sessions and Amount
   are empty, and Paid on holds today's date.
2. **Given** the profile's default currency is EUR and «Yoga» was created in UAH, **When** «+ New» is
   opened again, **Then** the currency is EUR.
3. **Given** the person never chose a default currency, **When** «+ New» is opened after creating a
   calendar in any currency, **Then** the currency is EUR, as for any new user.
4. **Given** the first attempt to create «Yoga» showed an error and the second one succeeded,
   **When** «+ New» is opened again, **Then** no error is shown.
5. **Given** the form is empty after creating «Yoga», **When** the person fills it in and creates
   «English», **Then** «English» is created only with what was typed this time.

---

### User Story 2 — Nothing typed is lost before the calendar exists (Priority: P1)

A person has filled in part of the form and looks into another calendar, or creating the calendar
fails. When they are back in the form, everything they typed is still there.

**Why this priority**: Clearing at the wrong moment would be worse than not clearing at all: the
person would have to type everything again.

**Independent Test**: Fill in the form, open another calendar, return to «+ New»: the values are
there. Repeat with a failed creation: the values are there together with the error.

**Acceptance Scenarios**:

1. **Given** a partly filled form, **When** the person opens another calendar and returns to «+ New»,
   **Then** every field holds what was typed, including the chosen currency.
2. **Given** a filled form with a mistake, **When** «Create calendar» is pressed and an error appears
   under a field, **Then** every field holds what was typed.
3. **Given** a filled form, **When** the calendar cannot be saved and the friendly error appears above
   the button, **Then** every field holds what was typed.
4. **Given** the dialog «Sessions don't divide evenly» is opened from the form, **When** it is closed
   or applied, **Then** the form behaves as in spec «Amount, sessions and price»; nothing else is
   cleared.

---

### User Story 3 — The clearing is not seen (Priority: P2)

After «Create calendar», the «+ New» curtain closes and the new calendar slides in. While the form is
still visible, it keeps the values; the person never sees them disappear.

**Why this priority**: Text vanishing in front of the person looks like something was lost. The
feature works without it, but the transition would look broken.

**Independent Test**: Create a calendar and watch the curtain close: the values stay in the form until
it is out of sight.

**Acceptance Scenarios**:

1. **Given** a filled form, **When** the calendar is created and the curtains switch, **Then** the
   values stay in the form for as long as any part of it is visible.
2. **Given** the switch is still running, **When** the person opens «+ New» again right away, **Then**
   the form opens empty.

---

### Edge Cases

- **First calendar**: the same rule; after the very first calendar is created, «+ New» opens empty.
- **The person opens another calendar while the new one is being saved**: once it is created, it opens
  as today, and the form is empty the next time.
- **Default currency changed in the profile while the form is partly filled**: unchanged — the
  currency in the form switches to the new default, the other fields stay.
- **Reloading the page or logging out**: unchanged — the form starts empty; drafts are not saved.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: After a calendar is created, the «+ New» form MUST be empty the next time it is opened:
  Name, Price per session, Sessions and Amount have no value; Paid on holds today's date (spec
  [«Order and date in the new calendar form»](../007-form-order-and-date/spec.md)).
- **FR-002**: After a calendar is created, the currency in the form MUST be the profile's default
  currency, or EUR if none was chosen.
- **FR-003**: After a calendar is created, the form MUST NOT show an error or an open dialog left from
  the previous calendar.
- **FR-004**: While no calendar was created, the form MUST keep everything typed: when another curtain
  is opened, when a check fails and when saving fails.
- **FR-005**: The clearing MUST NOT be visible: the values stay while any part of the closing form can
  be seen. If the form is opened again before the switch ends, FR-001 comes first.
- **FR-006**: The created calendar MUST open right after creating, as today, with no extra step,
  message or delay.
- **FR-007**: Fields, looks, texts, checks and calculations of the form MUST stay as they are. No new
  component, colour or text.
- **FR-008**: All of the above MUST work the same on desktop and on mobile.
- **FR-009**: Spec «Product description» MUST be updated: in «New calendar form», the success state
  «the form is not cleared» describes the new behaviour.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After creating a calendar, the person deletes 0 leftover values before entering the next
  one.
- **SC-002**: In 100% of cases where no calendar was created, 0 typed values are lost.
- **SC-003**: During the switch to the new calendar, 0 values are seen disappearing, on desktop and on
  mobile.
- **SC-004**: All existing checks of the form still pass on desktop and on mobile.

## Assumptions

- «Created» means the calendar was saved. If the person sees an error instead, it counts as not
  created, and the values stay.
- Asking for the default currency at sign-up is a separate backlog item (21 in `docs/roadmap.md`).
- No texts change, so the translation files stay as they are.
