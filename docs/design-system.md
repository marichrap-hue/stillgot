# Stillgot design system

Brutalist and quiet: black and white with one warm grey, Inter Regular only, 1px black lines,
no rounded corners, no shadows. Numbers and names are large; labels are small.

Source of truth for values — `src/index.css` (`@theme`). The same tokens exist as variables in the
Figma file «Design system» (collections Primitives, Color, Spacing, Border, Typography), with text
styles and components built on them.

## Color

| Token | Value | Primitive | Used for |
|---|---|---|---|
| `ink` | `#000000` | black | text, lines, black badge and buttons, planned day |
| `paper` | `#ffffff` | white | white curtain, popovers, text on black |
| `strip` | `#dfdfda` | warm-grey/200 | grey curtain |
| `passed` | `#ecece9` | warm-grey/100 | passed day fill, disabled button |
| `muted` | `#858577` | warm-grey/500 | secondary text, hints, passed day text |
| `weekday` | `#9a9a9a` | grey/400 | weekday names |
| `line` | `#cccccc` | grey/300 | lines between weeks and list rows |
| `error` | `#e0201b` | red/600 | errors under fields, destructive confirm |

In code: `bg-ink`, `text-muted`, `border-line`… (Tailwind classes generated from `--color-*`).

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

- 1px black (`ink`) — under fields, between sections, popover border, curtain edge.
- 1px grey (`line`) — between weeks in the calendar, between list rows.
- Corner radius 0 everywhere. No shadows.

## Icons

Pixelarticons, 24px, colour follows the text next to them:
ArrowRight, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Close, Share, SettingsCog, Pencil,
Logout, User, Eye, EyeOff, Calendar.

## Components

| Component | States | Look |
|---|---|---|
| Button | Default, Disabled | full-width black bar, label left, arrow right; disabled — `passed` fill, `muted` text |
| Field | Default, Error | label above (hint on the right), value, 1px black line below; error — label, line and value red, message under the field |
| Date field | With a date, Empty | a Field with icons at its right edge: Close (clears the date, only while there is one) and Calendar (opens the browser's date picker), 8px apart |
| Paid badge | — | black bar: number + «Paid» left, payment date right (date optional) |
| Counter | Passed, Planned (muted), Not scheduled | small label above a large number |
| Day cell | Empty, Passed, Planned | grey line on top; passed — `passed` fill and `muted` text; planned — black fill, white text |
| Curtain | Vertical / Horizontal × Grey / White | collapsed calendar: 56px strip with the name; vertical on desktop, horizontal on phone |
| Popover | — | white, 1px black border; header row: title + Close; body under a black line |
| Tooltip | — | «Coming soon» under a button whose feature isn't built yet. Not used at the moment: its only button, the settings cog, now opens «Calendar settings» |
| Dialog | — | a popover centred over the page, on a Scrim; header row: title + Close; body under a black line. 448px wide, on the phone the screen width minus 48px. Focus stays inside; Esc closes |
| Scrim | — | `ink` at 25% over the whole page while a Dialog is open; the page behind cannot be used |
| Option | Selected, Default, No result, Focus | one row of a single choice (look B, no marker): label (Small) and result (Input) in a 1px black frame, rows share the frame. Selected — black with white text; Default — white; No result — `passed` fill, `muted` text; Focus — 1px black outline 2px around the row |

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
