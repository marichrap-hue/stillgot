# Stillgot design system

Brutalist and quiet: near-black, white and warm greys, Inter Regular only, 1px black lines,
no rounded corners, no shadows. Numbers and names are large; labels are small.

Source of truth for values — `src/index.css` (`@theme`). The same tokens exist as variables in the
Figma file «Design system» (collections Primitives, Color, Spacing, Border, Typography), with text
styles and components built on them.

## Color

Two levels. The **palette** says which colour it is, the **roles** say where it goes. Screens and
components use only roles; a role points to one palette colour.

### Palette

| Name | Value |
|---|---|
| White | `#FCFCFA` |
| Gray 100 | `#E5E5E3` |
| Gray 300 | `#B2B2B1` |
| Gray 500 | `#80807E` |
| Gray 700 | `#4D4D4B` |
| Gray 900 | `#1A1A19` |
| Red 700 | `#C41B17` |

### Roles

| Role | Palette | In code | Used for |
|---|---|---|---|
| `text/primary` | Gray 900 | `text-primary` | text, icons |
| `text/secondary` | Gray 700 | `text-secondary` | hints, weekdays, notes, small grey labels, text of a passed day and of an inactive button on white |
| `text/muted` | Gray 500 | `text-muted` | large grey numbers only, from 24px |
| `text/inverse` | White | `text-inverse` | text and icons on black, on red and on `surface/disabled` |
| `surface/light` | White | `bg-surface-light` | page, white curtain, popovers, dialog; a passed day on a grey curtain |
| `surface/grey` | Gray 100 | `bg-surface-grey` | grey curtain; a passed day and an inactive button on a white background |
| `surface/inverse` | Gray 900 | `bg-surface-inverse` | main button, Paid badge, planned day, chosen option |
| `surface/disabled` | Gray 300 | `bg-surface-disabled` | inactive button on a grey background |
| `border/strong` | Gray 900 | `border-strong` | lines under fields, between sections, popover border, focus outline (`outline-strong`) |
| `border/subtle` | Gray 300 | `border-subtle` | lines between weeks and between list rows |
| `error` | Red 700 | `text-error`, `bg-error`, `border-error` | errors, delete buttons |

### Two backgrounds

A passed day and an inactive button look different on white and on grey. The nearest background decides:
a white popover on a grey curtain has the white look inside. In code a background is set with `on-light`
or `on-grey`, and what stands on it takes the right roles by itself.

| | On white (`on-light`) | On grey (`on-grey`) |
|---|---|---|
| Background | `surface/light` | `surface/grey` |
| Passed day | `surface/grey` | `surface/light` |
| Inactive button | `surface/grey` | `surface/disabled` |
| Text of an inactive button | `text/secondary` | `text/inverse` |

White: the page, white curtains, sign up, popovers, the dialog. Grey: grey curtains, «+ New» while there
are no calendars, log in, new password, the shared calendar.

## Type

Inter Regular, one weight. Sizes follow Tailwind.

| Style | Size / line height | Tailwind | Used for |
|---|---|---|---|
| Display | 96 / 110 | `md:text-8xl leading-[1.15]` | calendar name, desktop |
| Display/Mobile | 60 / 69 | `text-6xl leading-[1.15]` | calendar name, phone |
| Number | 36 / 40 | `text-4xl` | counters, Paid number |
| Title | 24 / 32 | `text-2xl` | month name |
| Curtain label | 20 / 28 | `text-xl` | name on a collapsed curtain |
| Input | 18 / 28 | `text-lg` | field value, Paid date, profile rows |
| Body | 16 / 24 | `text-base` | day number |
| Small | 14 / 20 | `text-sm` | buttons, popover text |
| Caption | 12 / 16 | `text-xs` | labels, hints, errors, weekdays |

## Spacing

Tailwind scale, 1 step = 4px. Steps in use: 1 (4), 2 (8), 3 (12), 4 (16), 6 (24), 8 (32), 10 (40).
Collapsed curtain strip: 14 (56px).

## Lines and corners

- 1px black (`border/strong`) — under fields, between sections, popover border, curtain edge.
- 1px grey (`border/subtle`) — between weeks in the calendar, between list rows.
- Corner radius 0 everywhere. No shadows.

## Icons

Pixelarticons, 24px, colour follows the text next to them:
ArrowRight, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Close, Share, SettingsCog, Pencil,
Logout, User, Eye, EyeOff, Calendar.

## Components

| Component | States | Look |
|---|---|---|
| Button | Default, Disabled | full-width black bar, label left, arrow right; disabled, also while waiting — by background: `surface/grey` with `text/secondary` on white, `surface/disabled` with `text/inverse` on grey. A red delete button is disabled the same way |
| Field | Default, Error | label above (hint on the right), value, 1px black line below; error — label, line and value red, message under the field |
| Date field | With a date, Empty | a Field with icons at its right edge: Close (clears the date, only while there is one) and Calendar (opens the browser's date picker), 8px apart |
| Paid badge | — | black bar: number + «Paid» left, payment date right (date optional) |
| Counter | Passed, Planned (muted), Not scheduled | small label above a large number; muted — number `text/muted`, label `text/secondary` |
| Day cell | Empty, Passed, Planned | grey line on top; passed — `surface/grey` on a white curtain, `surface/light` on a grey one, `text/secondary`; planned — black fill, white text |
| Curtain | Vertical / Horizontal × Grey / White | collapsed calendar: 56px strip with the name; vertical on desktop, horizontal on phone |
| Popover | — | white, 1px black border; header row: title + Close; body under a black line |
| Tooltip | — | «Coming soon» under a button whose feature isn't built yet. Not used at the moment: its only button, the settings cog, now opens «Calendar settings» |
| Dialog | — | a popover centred over the page, on a Scrim; header row: title + Close; body under a black line. 448px wide, on the phone the screen width minus 48px. Focus stays inside; Esc closes |
| Scrim | — | `surface/inverse` at 25% over the whole page while a Dialog is open; the page behind cannot be used |
| Option | Selected, Default, No result, Focus | one row of a single choice (look B, no marker): label (Small) and result (Input) in a 1px black frame, rows share the frame. Selected — black with white text; Default — white; No result — `surface/grey` fill, `text/secondary`; Focus — 1px black outline 2px around the row |

Popovers in the app: Schedule session (on a day), Share for viewing, Profile, Calendar settings.
Dialogs: Sessions don't divide evenly (over the «+ New» form, spec «Amount, sessions and price»).
Profile and Calendar settings share the same rows (label, chevron, one open at a time); the first
step of a delete (account or calendar) is a Button, the final one a red bar, with «Cancel» under it.

## Rules

- Errors are red and sit under their own field.
- Text actions (Edit, Cancel, Stop sharing) are black and underlined.
- Calendars alternate grey / white, starting with grey; «+ New» is white (grey while there are no calendars).
- The calendar always fits the screen: no page scroll.

## Voice and tone

- Friendly, with humour: talk to the person, not at them.
  «Are you Benjamin Button, living backwards in time? Sorry, here time only moves forward.»
- Errors say what to do next, never blame: «How much is one session?» rather than «Invalid price».
- One neutral word for what is paid for: **session** (UK заняття, DE Einheit) — a lesson, a training,
  a consultation.
- Every text exists in English, Ukrainian and German.
