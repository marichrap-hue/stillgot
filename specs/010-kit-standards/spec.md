# Feature Specification: Kit by the standards

**Feature Branch**: `010-kit-standards`

**Created**: 2027-01-01

**Status**: Draft

**Input**: The designer reviewed the kit: the spacing board has names and values but no rules, two popups break
the rules, and some components are not described. «If something breaks the rules, it has to be fixed. There must
be no exceptions. Descriptions must follow the standard.» (translated from Ukrainian)

> **Source of decisions.** On 2027-01-01 the designer confirmed one rule for all popups (padding 16, header 12,
> between fields and button 24, an opened row 16 and 16) after seeing it next to the popups as they were.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — All popups follow one rule (Priority: P1)

A person opens any popup or the dialog and sees the same padding and the same gaps.

**Independent Test**: Measure the day popup, Share, Profile, Calendar settings and the dialog: the numbers are equal.

**Acceptance Scenarios**:

1. **Given** any popup or the dialog, **Then** its content is 16 from every edge, and its header has 12 above and
   below, 16 at the sides.
2. **Given** fields and a button in a popup, **Then** there is 24 between them; between two fields side by side, 24.
3. **Given** a button in a popup and a button or a text next to it or above it, **Then** there is 16 between them.
4. **Given** an opened row of Profile or Calendar settings, **Then** its content is 16 from the row and 16 from the
   next line.
5. **Given** the phone, **Then** every popup fits the screen, and a time such as «06:00 PM» is fully visible.

### User Story 2 — Every spacing step has a rule (Priority: P1)

The designer or a developer makes a new screen and finds which step to take, in Figma and in the document.

**Independent Test**: Take any step: it has a name, a value and a description, the same in Figma and in the document.

**Acceptance Scenarios**:

1. **Given** any step of the scale, **Then** it has a name, a value, a description and examples.
2. **Given** any gap of the product, **Then** it is a step of the scale.

### User Story 3 — Every component is described (Priority: P2)

The designer opens the kit and finds every component the product uses.

**Independent Test**: Go through all screens and name each component: it is in the document.

**Acceptance Scenarios**:

1. **Given** the password field, the list, the time field, the menu row, the session row, the text action, the small
   red button, the calendar header and the top bar, **Then** each is in the table «Components» with its states.

### User Story 4 — Figma, the document and the product say the same (Priority: P2)

**Independent Test**: Compare colours, text styles, spacing and components in the three places.

**Acceptance Scenarios**:

1. **Given** the three places, **When** they are compared, **Then** there are no differences, or each is fixed.
2. **Given** the kit file, **Then** nothing in it is left from old versions (Inter, old colours, unused boards).

## Requirements *(mandatory)*

- **FR-001**: All popups and the dialog MUST have the padding 16, the header 12 above and below, 24 between fields and
  between fields and a button, 16 between a button and what stands next to it.
- **FR-002**: The header of a popup MUST be one component.
- **FR-003**: Every gap and padding of the product MUST be a step of this scale:

| Name | Value | Description |
|---|---|---|
| `spacing/1` | 4 | Between parts of one element |
| `spacing/2` | 8 | Padding inside a button; between an icon and what belongs to it |
| `spacing/3` | 12 | Between items in one row; above and below a row or a popup header |
| `spacing/4` | 16 | Padding of a popup; in a popup, between a button and what stands next to it |
| `spacing/6` | 24 | Side padding of a screen; between fields side by side; in a popup, between fields and button |
| `spacing/8` | 32 | Between fields of a form on a screen |
| `spacing/10` | 40 | Between the top line of a screen and its content |
| `spacing/14` | 56 | Size of a collapsed curtain, not a gap |

- **FR-004**: The document MUST give for every step its name, value, description and examples; in Figma the
  description MUST be in the variable and on the board «Spacing».
- **FR-005**: Every component of the product MUST be described in the document.
- **FR-006**: Colours, text styles, texts and behaviour MUST stay as they are, except what
  [components.md](./components.md) changes after the designer confirms a component.
- **FR-007**: All of the above MUST work on desktop and on the phone.

## Success Criteria *(mandatory)*

- **SC-001**: In all four popups and the dialog the measured padding and gaps are equal to FR-001.
- **SC-002**: 100% of gaps and paddings in the code are steps of FR-003.
- **SC-003**: 100% of steps and components have a description; the document and Figma have the same text for steps.

## Assumptions

- Names, values and descriptions are the three parts of a design token; Figma keeps them in a variable.
- Variables in Figma are changed by a local plugin the designer runs herself.
- The popups of the phone in the middle of the screen on a dimmed background belong to roadmap item 15.
