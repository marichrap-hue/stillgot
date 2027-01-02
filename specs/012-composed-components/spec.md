# Feature Specification: Composed components

**Feature Branch**: `012-composed-components`

**Created**: 2027-01-02

**Status**: In progress, one component at a time

**Input**: The next part of «Kit by the standards»: the components made of simple ones. «One by one; I am going to change
the curtain a little.» (the designer, in short, translated from Ukrainian)

Names and values: [components.md](components.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 — The header of the calendar is steady and honest (Priority: P1)

A person goes through the months without chasing the arrow, and sees that a view by week is coming.

**Independent Test**: Press the arrow to the next month a few times without moving the pointer; open «Month».

**Acceptance Scenarios**:

1. **Given** the desktop, **When** the month changes, **Then** both arrows stay where they were.
2. **Given** the header, **When** «Month» is pressed, **Then** a list opens: Month is chosen, Week is disabled, «Coming soon».
3. **Given** the open list, **When** Month, Esc or a place outside is pressed, **Then** it closes.
4. **Given** the keyboard, **Then** the list opens, is gone through with the arrows and closes; focus returns to «Month».

### User Story 2 — A session in the list says what it is and what can be done (Priority: P1)

A person opens a day and sees every session: when, whether it is over, and in «All» of which calendar.

**Independent Test**: In «All» open a day with a passed and a planned session, one of a calendar with a long name.

**Acceptance Scenarios**:

1. **Given** «All» and a long name of a calendar, **Then** Passed or Planned and both actions are seen in full.
2. **Given** a passed session, **Then** its time is grey and its actions are Edit and Remove; Remove asks «Remove session?».
3. **Given** a planned session, **Then** its actions are Edit and Cancel, as before.
4. **Given** Remove and «Yes», **Then** the session is gone and its paid session is not scheduled again.

Stories of other components are added when their turn comes.

## Requirements *(mandatory)*

- **FR-001**: Each component MUST follow its table in [components.md](components.md).
- **FR-002**: Every colour MUST be a role, every distance a step of spacing.
- **FR-003**: The site MUST NOT change before the designer confirms the component.

## Success Criteria *(mandatory)*

- **SC-001**: 100% of what can be pressed shows hover, pressed and focus.
- **SC-002**: The document, the site and Figma describe each component in the same words.

## Assumptions

- Flows do not change here. The rows of Profile and Calendar settings are not in the kit: item 28 of the roadmap.
- The curtain is a separate feature, after the designer decides what changes in it.
