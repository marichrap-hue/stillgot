# Feature Specification: Simple components

**Feature Branch**: `011-simple-components`

**Created**: 2027-01-01

**Status**: Confirmed by the designer on 2027-01-01

**Input**: The next part of «Kit by the standards»: after buttons and fields, bring Option, Paid badge, Counter and
Day to the standard — described and checked first, then changed on the site. «If something breaks the rules, it has
to be fixed. There must be no exceptions.» (translated from Ukrainian)

Names and values: [components.md](components.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 — A day answers to the person (Priority: P1)

A person moves over the calendar with the pointer or the keyboard and sees which day they are about to open.

**Independent Test**: Go through an empty, a passed and a planned day with the pointer and with Tab.

**Acceptance Scenarios**:

1. **Given** any day that can be opened, **When** the pointer is over it or it is pressed, **Then** it changes and the
   pointer is a hand.
2. **Given** the keyboard, **When** a day has focus, **Then** a frame is seen on it, on a planned (black) day too.
3. **Given** a shared calendar, view only, **Then** days do not react.
4. **Given** the phone, **When** a session has a time, **Then** the whole time is seen in the day.
5. **Given** more sessions than fit in a day, **Then** those that fit are seen in full and the last line says how many
   more there are; no line is ever cut from above or below.

### User Story 2 — The counters and the calendar speak the same language (Priority: P2)

A person looks at the counters and at the calendar: what is over is grey, what is ahead is black, in both.

**Independent Test**: Compare the colours of Passed and Planned in the counters and in the days.

**Acceptance Scenarios**:

1. **Given** any calendar, **Then** the number of Passed is grey, the numbers of Planned and Not scheduled are black.

### User Story 3 — A choice looks like something to choose (Priority: P2)

**Independent Test**: Open the dialog «Sessions don't divide evenly» and go over both rows.

**Acceptance Scenarios**:

1. **Given** the row that is not chosen, **When** the pointer is over it, **Then** the pointer is a hand.
3. **Given** any row, **Then** the label and the result stand closer to each other than to the edges.
2. **Given** a wrong number in a field, **Then** the rows are grey and do not react.

### Edge Cases

- Several sessions in one day; a planned day next to another planned day (the frame of focus is still seen).
- A session without a time on the phone.
- No payment date on the Paid badge.

## Requirements *(mandatory)*

- **FR-001**: Each of the four components MUST follow its table in [components.md](components.md).
- **FR-002**: Corner radius 2 MUST stand on what is pressed or filled in by itself and on the Paid badge; the days of the
  calendar are cells of one table and keep square corners.
- **FR-003**: Every colour MUST be a role; a mix such as «black at 5%» MUST NOT be used.
- **FR-004**: What a screen reader says about a day MUST NOT become shorter on the phone.

## Success Criteria *(mandatory)*

- **SC-001**: 100% of the days that can be opened show hover, pressed and focus.
- **SC-002**: On a phone 375 wide a time such as «18:00» is never cut in a day.
- **SC-003**: The document, the site and Figma describe the four components in the same words.

## Assumptions

- A mark for today is not a part of this work: the product does not have it.
- The date on the badge with the month in letters is item 24 of the roadmap.
