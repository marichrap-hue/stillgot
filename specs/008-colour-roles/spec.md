# Feature Specification: New colours in two levels

**Feature Branch**: `008-colour-roles` (code); this document lives on `spec-kit`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "New colours in two levels, item 25 in docs/roadmap.md. Palette: White #FCFCFA,
Gray 100 #E5E5E3, Gray 300 #B2B2B1, Gray 500 #80807E, Gray 700 #4D4D4B, Gray 900 #1A1A19, Red 600 #E0201B.
Roles: text/primary Gray 900, text/secondary Gray 700, text/muted Gray 500 (large numbers only),
text/inverse White, surface/light White, surface/grey Gray 100, surface/inverse Gray 900, border/strong
Gray 900, border/subtle Gray 300, error Red 600. Screens use only roles, not palette colours. The same
names in Figma, in the design system document and in the code. A passed day: Gray 100 on a white curtain,
White on a grey one, text Gray 700. A planned day: black with white text, as now. Small grey text (hints,
weekdays, the label «Planned») Gray 700. Lines between weeks Gray 300. Only colours change: sizes, spacing,
texts and behaviour stay as they are." (translated from Ukrainian)

> **Source of decisions.** The designer's palette from Figma and her review on 2026-12-31. The two levels,
> the names of the roles, the rule for passed days, the light inactive button and the darker red (Red 700
> instead of Red 600 of the input) are confirmed by her. An inactive button on a grey background — Gray 300
> with White text, role `surface/disabled` — is her decision too. The mockup she sent with the palette is a source of colours only: its sizes and its day states are not part of this feature.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — A calm, readable calendar (Priority: P1)

A person opens a calendar and sees at once which days have passed, which are planned and where the weeks
end, on a grey curtain as well as on a white one.

**Why this priority**: The calendar is the heart of the product. Passed days, lines and the grey curtain
share the same light grey in the new palette, so without a rule they would disappear on a grey curtain.

**Independent Test**: Open two calendars with passed and planned sessions, one on a grey and one on a white
curtain: days and lines are visible on both.

**Acceptance Scenarios**:

1. **Given** a calendar on a white curtain, **When** it has a passed day, **Then** the day is Gray 100 with
   Gray 700 text.
2. **Given** a calendar on a grey curtain, **When** it has a passed day, **Then** the day is White with
   Gray 700 text.
3. **Given** any curtain, **When** a day is planned, **Then** it is Gray 900 with White text.
4. **Given** any curtain, **Then** the lines between weeks are Gray 300 and can be seen.
5. **Given** the calendar opened by a share link, **Then** it has the same colours.
6. **Given** the counters, **Then** the number of «Planned» is Gray 500 and its label Gray 700; «Passed» and
   «Not scheduled» are Gray 900.

---

### User Story 2 — Forms and popups in the same colours (Priority: P1)

A person logs in, creates a calendar or opens a popup and sees the same palette everywhere; hints and
errors are easy to read.

**Why this priority**: A half-changed palette looks like a mistake, and small grey text is hard to read today.

**Independent Test**: Go through log in, sign up, «+ New», every popup and the dialog: no old colour is
left, and small text is readable.

**Acceptance Scenarios**:

1. **Given** any popup or the dialog, **Then** it is White with a Gray 900 border and Gray 900 text.
2. **Given** a field with a hint, **Then** the hint is Gray 700.
3. **Given** a main button, **Then** it is Gray 900 with White text and icon.
4. **Given** a main button that cannot be pressed, or one that is waiting for an answer («Wait…»), **Then** it
   is light: on a white background (popups, dialog, white curtain) Gray 100 with Gray 700 text and icon, on
   a grey one («+ New» without calendars, log in, new password) Gray 300 with White text and icon. Sign up
   stands on white.
5. **Given** an error on a grey background (log in, «+ New» without calendars), **Then** its text is Red 700
   and readable, as it is in the white popups.
6. **Given** a delete button, **Then** it is Red 700 with White text.

---

### User Story 3 — One name for one colour (Priority: P2)

The designer changes a role in Figma and names it; the same name is found in the design system document and
in the code, so nothing has to be translated.

**Why this priority**: It does not change what people see, but it makes every later change of colour safe.

**Independent Test**: Take any role from the table below: it has the same name and the same colour in Figma,
in the document and in the code.

**Acceptance Scenarios**:

1. **Given** the list of roles, **When** the document, the code and Figma are compared, **Then** names and
   values are equal.
2. **Given** a role is given another palette colour in the code, **When** the product is opened, **Then**
   every place with this role changes, without changing any screen.

---

### Edge Cases

- **The first calendar form**: while there are no calendars, «+ New» stands on a grey curtain; its lines,
  hints, errors and the button are readable there.
- **«All»**: one of the grey or white curtains, with the same rule for passed days.
- **A day with both passed and planned sessions**: which state the day shows does not change, only its colours.
- **Pointer over a day**: the light highlight stays visible on both curtains.
- **Switching curtains**: while they slide, each keeps its own background and its own colour of passed days.
- **Icons**: take the colour of the text next to them, as now.
- **The page behind the dialog**: dimmed as now, with Gray 900 instead of pure black.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The product MUST have one palette:

| Palette | Value |
|---|---|
| White | `#FCFCFA` |
| Gray 100 | `#E5E5E3` |
| Gray 300 | `#B2B2B1` |
| Gray 500 | `#80807E` |
| Gray 700 | `#4D4D4B` |
| Gray 900 | `#1A1A19` |
| Red 700 | `#C41B17` |

- **FR-002**: The product MUST have these roles, each pointing to one palette colour:

| Role | Palette | Used for |
|---|---|---|
| `text/primary` | Gray 900 | text, icons |
| `text/secondary` | Gray 700 | hints, weekdays, notes, small grey labels, text of a passed day and of an inactive button on white |
| `text/muted` | Gray 500 | large grey numbers only |
| `text/inverse` | White | text and icons on black, on red and on `surface/disabled` |
| `surface/light` | White | white curtain, popups, dialog; a passed day on a grey curtain |
| `surface/grey` | Gray 100 | grey curtain; a passed day and an inactive button on a white background |
| `surface/inverse` | Gray 900 | main button, Paid badge, planned day, chosen option |
| `surface/disabled` | Gray 300 | inactive button on a grey background |
| `border/strong` | Gray 900 | lines under fields, between sections, borders of popups |
| `border/subtle` | Gray 300 | lines between weeks and between rows of a list |
| `error` | Red 700 | errors, delete buttons |

- **FR-003**: Screens MUST take colours only from roles, never from the palette or from a value of their own.
- **FR-004**: The names of the palette and of the roles MUST be the same in Figma, in the design system
  document and in the code. The old names (ink, paper, strip, passed, weekday, line, and `muted` on its own) MUST NOT be
  left; `muted` stays only as the role `text/muted`.
- **FR-005**: A passed day MUST be `surface/grey` on a white curtain and `surface/light` on a grey one, with
  `text/secondary`.
- **FR-006**: A planned day MUST be `surface/inverse` with `text/inverse`.
- **FR-007**: Text smaller than 24px MUST NOT use `text/muted`.
- **FR-008**: All text MUST meet WCAG 2.2 AA on its background: 4.5 for small text, 3 for text from 24px.
  The text of an inactive button is exempt, as in WCAG itself: White on Gray 300 has 2.1.
- **FR-009**: A main button that cannot be pressed or is waiting MUST be `surface/grey` with
  `text/secondary` on a white background and `surface/disabled` with `text/inverse` on a grey one. A delete
  button that is waiting MUST look the same way.
- **FR-010**: Only colours change. Sizes, spacing, fonts, texts, the order of curtains and all behaviour
  MUST stay as they are.
- **FR-011**: All of the above MUST work on desktop and on mobile.
- **FR-012**: The design system document MUST describe both levels and where each role is used.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On a grey and on a white curtain, a person can tell passed, planned and empty days apart and
  see the lines between weeks.
- **SC-002**: 100% of texts, except those of inactive buttons, meet the contrast of FR-008.
- **SC-003**: 0 old colours are left on any screen.
- **SC-004**: Every role has the same name and value in Figma, in the document and in the code.
- **SC-005**: Except for colours, every screen looks the same as before.

## Assumptions

- Variables in Figma are made by the designer, by the table of FR-002; the code does not wait for them.
- Gray 100 is `#E5E5E3`, as in the Figma variables; `#E6E6E3` in the copied mockup is taken as rounding.
- «Passed» stays grey and «Planned» stays black. The mockup shows them the other way round; it is not
  taken over.
- The icon of the page in the browser tab is a separate item (roadmap, «Own favicon»).
- Popups and the dialog are always on `surface/light`, as today.
- There is no dark theme, as today.
