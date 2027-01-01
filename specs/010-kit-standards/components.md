# Components, level by level

**Spec**: [spec.md](spec.md) | Order confirmed by the designer on 2027-01-01: from the simple to the complex. A
popup is not touched before the buttons and the inputs in it follow the standard.

| Level | Components |
|---|---|
| 1. Foundation | colours, type, spacing, lines, icons — done |
| 2. Simple | Button; Text action; Icon button; Input (text, number, password, date, time, list); Option, Paid badge, Counter, Day |
| 3. Composed | popup header, menu row, session row, top bar, calendar header, curtain |
| 4. Windows | popups and the dialog: width, padding, the phone |
| 5. Screens | log in, «+ New», calendar; desktop and phone |

Each component goes through the same steps: purpose and variants → parts → states → what it shares with others →
the designer confirms → the site and the document change → the designer compares Figma.

## Button

**Status**: confirmed by the designer on 2027-01-01; in the code: `src/Button.tsx`.

**Purpose**: the main action of a form or a popup. Anything secondary next to it is a Text action.

### Before (measured on 2027-01-01, the same on desktop and on the phone)

| Variant | Where | Size | Arrow |
|---|---|---|---|
| Black, 16 places | log in, sign up, «+ New», all popups, the dialog | height 40, the full width of its place | yes |
| Red, 2 places | the last step of deleting a calendar or an account | height 36, full width | no |
| Small red, 1 place | «Yes» in a session row | height 36, as wide as the text | no |

Shared by all: padding 8, Body Medium, `text/inverse`, no border, square corners; the same inactive look.

### What breaks the standard

1. Height: 40 with an arrow, 36 without it.
2. Hover: none; the pointer stays an arrow and not a hand.
3. Focus: the blue outline of the browser, a colour that is not in the kit; the Option already has a black one.
4. The look is written by hand in 7 of 19 places instead of one component.

### Proposal

| Variant | Used for | Look | Arrow |
|---|---|---|---|
| Primary | the main action, one in a form or a popup | `surface/inverse`, `text/inverse` | yes |
| Secondary | a second action next to the main one | `surface/light`, `text/primary`, 1px `border/strong` inside the edge | no |
| Danger | the last step of a delete | `error`, `text/inverse` | no |

Shared by all: height 40, padding 8, Body Medium, text left, corner radius 2 (the designer, 2027-01-01; other components are
decided when their turn comes). Width: Full — the width of its
place; Hug — as wide as its text, only inside a row.

| State | Primary | Secondary | Danger |
|---|---|---|---|
| Default | Gray 900 | White with a frame | Red 700 |
| Hover, Pressed | Gray 700 | Gray 100, the frame stays | Red 900 `#8F1411`, **new in the palette** |
| Focus (keyboard) | the shared frame | the shared frame | the shared frame |
| Disabled | by background, as now | no fill, `text/secondary`, `border/subtle` | as Primary |
| Loading | Disabled with «Wait…» | the same | the same |

- Hover: the pointer is a hand. Pressed looks like Hover: on the phone there is no Hover, and a press has to be seen.
- Focus is one rule for every component (level 1): 1px `border/strong` outline, 2px away.
- Disabled and Loading have neither Hover nor Pressed.
- A button has no error state: the message stands above it.
- An inverted hover (white with a frame) was rejected by the designer on 2027-01-01: it is the look of Secondary.

Red 900 is added to the palette.

## Text action

**Status**: confirmed by the designer on 2027-01-01; in the code: `src/Button.tsx`, `TextAction`.

**Purpose**: a small action without a button next to it, or a way to another screen.

| Rule | Places |
|---|---|
| Next to a button → a Secondary button | «Stop sharing», «Keep», «Keep as is», «Cancel» of a delete |
| On its own → underlined text | «Edit» and «Cancel» of a session |
| Leads to another screen → underlined text | «Forgot password?», «Back to log in» |

In a delete «Cancel» comes first, in the place of the button just pressed, and the Danger button under it, so that
a double click deletes nothing.

Parts: Body Medium, `text/primary`, underline 4px below the text, no padding. Focus: the shared frame.

Hover and Pressed: the underline disappears, the pointer is a hand.

## Icon button

**Status**: colours chosen by the designer on 2027-01-01: as a Secondary button, without the frame; in the code: `src/Button.tsx`, `IconButton`.

**Purpose**: an action shown by an icon alone. Every one has a name for screen readers.

### Before (measured on 2027-01-01, the same on desktop and on the phone)

| Icon | Where |
|---|---|
| Logout, User | top bar |
| ChevronLeft, ChevronRight | month |
| Share, SettingsCog | calendar header |
| Close | every popup, the dialog; clears the date in a field |
| Calendar, Eye, EyeOff | inside a field |

Not icon buttons: Pencil on a planned day (the whole day is pressed), ArrowRight in a button, the chevron of a menu
row, «Month» with ChevronDown (does nothing yet).

### What broke the standard

1. The area that can be pressed is 24 × 24, the icon itself: the least WCAG 2.2 AA allows, small for a finger.
2. Hover and Pressed: none; the pointer is not a hand.
3. Focus: the blue outline of the browser.
4. Written by hand in every place.

### Rule

| Property | Rule |
|---|---|
| Icon | 24, `text/primary`, no frame. It stays where it was |
| Pressed area | 40 × 40, corner radius 2: the icon and 8 around it |
| Where icons stand close | 32 × 32: in a field (40 would cover its line); Share and SettingsCog on the phone (12 apart, and the row is already wider than the screen: roadmap, item 15) |
| Hover, Pressed | the area gets a fill: `surface/grey` on white, as in Secondary; `surface/light` on grey, where grey would not be seen; the pointer is a hand |
| Focus | the shared frame, 2px away from the icon |
| Disabled | not used |

## Input

**Status**: the frame instead of the line, the four states, no fill and the corner radius 2 are chosen by the designer on
2027-01-01; in the code: `src/Field.tsx`.

**Purpose**: one look for everything a person fills in: text, number, password, date, time, list, and the share link.

### What broke the standard

1. Only the line below: among the other lines of the site a field is hard to tell from a divider.
2. Focus changes nothing but the cursor.
3. Empty and Filled look the same; there is no placeholder.
4. The list has the arrow of the browser, the time has the clock of the browser.
5. The share link was written by hand.

### Look

| Property | Rule |
|---|---|
| Box | height 40, padding 8 at the sides, 1px frame, corner radius 2, no fill: the background is the one the field stands on |
| Label | above, 4 from the box, Caption; the hint at its right end, Caption, `text/secondary` in every state |
| Value | Body Large |
| Icons | 24, at the right edge: Eye, EyeOff, Close, Calendar, Clock (time), ChevronDown (list) |
| Message | below, 4 from the box, Caption, `error` |

| State | Label | Value | Frame |
|---|---|---|---|
| Empty | `text/secondary` | placeholder, `text/secondary` | `border/field` |
| Filled | `text/secondary` | `text/primary` | `border/field` |
| Focused | `text/primary` | `text/primary` | `border/strong` |
| Error | `error` | `error` | `error` |

New role `border/field` → Gray 500: 3.85 : 1 on white, 3.14 : 1 on grey (WCAG 1.4.11 asks for 3 : 1).
`border/subtle` (Gray 300) is too light: 2.07 and 1.68.

The frame is black only while the cursor is in the field itself, not on its icon. From and To turn red together, with one
message under both. The share link is read only: the same box, its name only for screen readers.

### Placeholders

Price per session and Amount — 0.00, Sessions — 0. An empty date and time show the format of the browser in
`text/secondary`. A list always has a value.

### New texts

| Key | EN | UK | DE |
|---|---|---|---|
| Name | Enter calendar name | Введіть назву календаря | Kalendername eingeben |
| Email, New email | Enter email | Введіть пошту | E-Mail eingeben |
| Password | Enter password | Введіть пароль | Passwort eingeben |
| Clock icon label | Choose time | Вибрати час | Uhrzeit wählen |
