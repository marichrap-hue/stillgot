# Stillgot design system

Brutalist and quiet: near-black, white and warm greys, two fonts in Regular only, 1px black lines,
square corners (2px on what stands by itself, see «Lines and corners»), no shadows. Numbers and names are large; labels are small.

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
| Red 900 | `#8F1411` |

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
| `surface/inverse-hover` | Gray 700 | `bg-surface-inverse-hover` | Primary button under the pointer or pressed |
| `surface/disabled` | Gray 300 | `bg-surface-disabled` | inactive button on a grey background |
| `border/strong` | Gray 900 | `border-strong` | lines between sections, popover border, frame of a field in focus, focus outline (`outline-strong`) |
| `border/field` | Gray 500 | `border-field` | frame of a field |
| `border/subtle` | Gray 300 | `border-subtle` | lines between weeks and between list rows |
| `error` | Red 700 | `text-error`, `bg-error`, `border-error` | errors, delete buttons |
| `error-hover` | Red 900 | `bg-error-hover` | Danger button under the pointer or pressed |

### Two backgrounds

A passed day and an inactive button look different on white and on grey. The nearest background decides:
a white popover on a grey curtain has the white look inside. In code a background is set with `on-light`
or `on-grey`, and what stands on it takes the right roles by itself.

| | On white (`on-light`) | On grey (`on-grey`) |
|---|---|---|
| Background | `surface/light` | `surface/grey` |
| Passed day | `surface/grey` | `surface/light` |
| Icon button under the pointer or pressed | `surface/grey` | `surface/light` |
| Inactive button | `surface/grey` | `surface/disabled` |
| Text of an inactive button | `text/secondary` | `text/inverse` |

White: the page, white curtains, sign up, popovers, the dialog. Grey: grey curtains, «+ New» while there
are no calendars, log in, new password, the shared calendar.

## Type

Two fonts, each in one weight, Regular. Importance is shown by size and colour, never by bold.

| Font | Used for |
|---|---|
| Kibernetyk Mono | names of calendars, titles of screens, large numbers |
| Fixel Display | all other text |

Digits of Fixel Display are standard, with a plain zero, as in Figma: no tabular figures (`tabular-nums`) — they bring
a slashed zero. The slashed zero of Kibernetyk Mono stays: it belongs to names, titles and large numbers.

Both are free (SIL Open Font License). While a font loads, text is shown in Helvetica Neue or Arial.

A style is named by its level, not by its place; one style is used in many places. Size / line height:

| Style | Font | Desktop | Phone | In code | Used for |
|---|---|---|---|---|---|
| Display | Kibernetyk Mono | 96 / 110 | 40 / 46 | `type-display` | calendar name, titles of screens |
| Headline | Kibernetyk Mono | 36 / 40 | 36 / 40 | `type-headline` | counters, number on the Paid badge |
| Title Large | Fixel Display | 24 / 32 | 18 / 28 | `type-title-large` | month name |
| Title Medium | Fixel Display | 20 / 28 | 20 / 28 | `type-title-medium` | name on a collapsed curtain |
| Body Large | Fixel Display | 18 / 28 | 16 / 24 | `type-body-large` | text in every input, «Paid» and its date, rows of Profile and Calendar settings, notes on a screen, day number, «Month» |
| Body Medium | Fixel Display | 14 / 20 | 14 / 20 | `type-body-medium` | buttons, text of popups, text actions, notes in the days |
| Caption | Fixel Display | 12 / 16 | 12 / 16 | `type-caption` | labels, hints, errors, weekdays |

In Figma a style has one size, so Display, Title Large and Body Large have a pair with `/Mobile` in the name.

- A name breaks between words first. A word longer than the line goes on to the next one and is never cut off.
- Digits that stand in columns or change (counters, dates, times) have equal width.

## Spacing

1 step = 4px; the number in the name is the number of steps and the same number in code (`spacing/2` → `p-2`,
`gap-2`). Every gap and padding is one of these steps, without exceptions.

| Name | Value | Description | Examples |
|---|---|---|---|
| `spacing/1` | 4 | Between parts of one element | label and field, number and «Paid», above and below the text in a field |
| `spacing/2` | 8 | Padding inside a button; between an icon and what belongs to it | buttons, the Paid badge, a day on desktop; icons in a field, an icon and its popup |
| `spacing/3` | 12 | Between items in one row; above and below a row or a popup header | time, Edit and Cancel of a session; rows of Profile, the counters; padding of an Option |
| `spacing/4` | 16 | Padding of a popup; in a popup, between a button and what stands next to it | all popups and the dialog; «Copy link» and «Stop sharing» |
| `spacing/6` | 24 | Side padding of a screen; between fields side by side; in a popup, between fields and button | From and To; «Price per session» and «Sessions»; the counters |
| `spacing/8` | 32 | Between fields of a form on a screen | log in, sign up, «+ New» |
| `spacing/10` | 40 | Between the top line of a screen and its content | «New calendar», «Log in» |
| `spacing/14` | 56 | Size of a collapsed curtain, not a gap | strip of a calendar |

Different on desktop and on the phone:

| Place | Desktop | Phone |
|---|---|---|
| Padding of a day | 8 | 4 |
| Between items in the row of the month | 24 | 12 |
| Name on a collapsed curtain, from the edge | 24 | 16 |

## Lines and corners

- 1px dark grey (`border/field`) — frame of a field; black in focus, red with an error.
- 1px black (`border/strong`) — between sections, popover border, curtain edge.
- 1px grey (`border/subtle`) — between weeks in the calendar, between list rows.
- Corner radius: 2 on what stands by itself — a button, an icon button, a field, an Option, the Paid badge (`rounded-control`).
  Days of the calendar are cells of one table: 0. Popups, the dialog and curtains: 0 until their review.

## Icons

Pixelarticons, 24px, colour follows the text next to them:
ArrowRight, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Close, Share, SettingsCog, Pencil,
Logout, User, Eye, EyeOff, Calendar, Clock.

## Components

| Component | States | Look |
|---|---|---|
| Button | Primary / Secondary / Danger × Default, Hover, Pressed, Focus, Disabled, Loading | see «Button» below |
| Field | Empty, Filled, Focused, Error | one look for every input — text, number, password, date, time, list: see «Field» below |
| Icon button | Default, Hover, Pressed, Focus | an icon 24 without a frame, the colours of a Secondary button: see «Icon button» below |
| Password field | Hidden, Shown | a Field with an icon at its right edge: Eye shows the password, EyeOff hides it |
| Time field | Empty, With a time, Error | a Field with the icon Clock at its right edge, which opens the time picker of the browser; From and To stand side by side; with an error both are red, one message under both |
| List | — | a Field that opens the list of the browser, with ChevronDown at its right edge: currency, calendar |
| Date field | With a date, Empty | a Field with icons at its right edge: Close (clears the date, only while there is one) and Calendar (opens the browser's date picker), 8px apart |
| Text action | Default, Hover, Pressed, Focus | Body Medium, black, underlined 4px below the text; Hover and Pressed — no underline, the pointer is a hand; focus as in a Button. Only where no button stands next to it (Edit and Cancel or Remove of a session) or where it leads to another screen («Forgot password?», «Back to log in») |
| Paid badge | — | black bar, corner radius 2: number + «Paid» left, payment date right (date optional) |
| Counter | Passed (muted), Planned, Not scheduled | small label above a large number; muted — number `text/muted`, label `text/secondary`: what is over is grey, as in the calendar |
| Day cell | Empty, Passed, Planned × Default, Hover, Pressed, Focus | number (Body Large), under it the sessions (Body Medium): time and state, in «All» time and calendar, on the phone only the time; what does not fit — «+3 more» in the last line (phone «+3»), with room for one line only «×3»; grey line on top; passed — `surface/grey` on a white curtain, `surface/light` on a grey one, `text/secondary`; planned — black fill, white text. Hover and Pressed — a 1px frame `border/field` inside, a planned day `surface/inverse-hover`; the pointer is a hand. Focus — a 1px black frame inside, on a planned day white, 2 from the edge. View only — does not react |
| Curtain | Vertical / Horizontal × Grey / White | collapsed calendar: 56px strip with the name; vertical on desktop, horizontal on phone |
| Top bar | Signed in, View only | «Stillgot» left (Caption); right — the icons Logout and User, 16 apart; for a shared calendar «View only» (`text/secondary`) instead of the icons |
| Calendar header | One calendar, All, View only | ChevronLeft, the month (Title Large), ChevronRight, 8 apart; on desktop the month has the width of the longest name and stands in the middle, so the arrows never move; on the phone it is short, «Dec 2026». At the right edge the dropdown of views, then the Icon buttons Share and SettingsCog, 16 apart. «All» and «View only» have neither Share nor SettingsCog |
| Dropdown of views | Closed, Open | «Month» (Body Large) with ChevronDown, 8 apart, Hover, Pressed and Focus as in an Icon button; the list opens 8 below, right edges aligned, 224 wide, 1px black border, options Body Large, padding 12 and 16. Selected — black with white text; disabled (Week) — `surface/grey`, `text/secondary`, «Coming soon» (Caption) at the right edge; Focus — a 1px frame inside, 2 from the edge |
| List item | Planned, Passed × One calendar, All; Cancel question, Edit | a session in the popover of a day. Primary text — the time or «No time», Passed `text/secondary`; secondary text — «Passed» or «Planned», `text/secondary`; in «All» supporting text under them — the calendar, Caption, `text/secondary`, the only line that may be cut. At the right edge the text actions: Edit and Cancel, of a passed session Edit and Remove. Body Medium, 12 apart, 12 above and below, 16 at the sides, a grey line between items. Cancel question — «Cancel session?» or «Remove session?», a Danger button «Yes» and a Secondary «Keep», both as wide as their text. Edit — From and To, a Primary «Save time» and a Secondary «Keep as is» next to it |
| Popover | — | white, 1px black border; header row: title + Close, 12 above and below; body under a black line, 16 from every edge; 24 between fields and button, 16 between a button and what stands next to it |
| Tooltip | — | «Coming soon» under a button whose feature isn't built yet. Not used at the moment: its only button, the settings cog, now opens «Calendar settings» |
| Dialog | — | a popover centred over the page, on a Scrim; header row: title + Close; body under a black line. 448px wide, on the phone the screen width minus 48px. Focus stays inside; Esc closes |
| Scrim | — | `surface/inverse` at 25% over the whole page while a Dialog is open; the page behind cannot be used |
| Option | Selected, Default, No result, Focus | one row of a single choice (look B, no marker): label (Caption) and result (Body Large) in a 1px black frame with corner radius 2, rows share the frame; padding 12, no gap between label and result. Selected — black with white text; Default — white; No result — `surface/grey` fill, `text/secondary`; Focus — 1px black outline 2px around the row |

Popovers in the app: Schedule session (on a day), Share for viewing, Profile, Calendar settings.
Dialogs: Sessions don't divide evenly (over the «+ New» form, spec «Amount, sessions and price»).
Profile and Calendar settings share the same rows (label, chevron, one open at a time); the first
step of a delete (account or calendar) is a Primary button. In its place then comes «Cancel» (Secondary), and under it
the Danger button: a double click deletes nothing.

### Button

| Variant | Used for | Look | Arrow |
|---|---|---|---|
| Primary | the main action, one in a form or a popup | `surface/inverse`, `text/inverse` | ArrowRight at the right edge |
| Secondary | an action next to another button: «Stop sharing», «Keep», «Keep as is», «Cancel» of a delete | `surface/light`, `text/primary`, 1px `border/strong` inside the edge | no |
| Danger | the last step of a delete | `error`, `text/inverse` | no |

All: height 40, padding 8, corner radius 2, Body Medium, text left. As wide as its place; inside a row as wide as its text.

| State | Primary | Secondary | Danger |
|---|---|---|---|
| Hover, Pressed | `surface/inverse-hover` | `surface/grey`, the frame stays | `error-hover` |
| Focus (keyboard) | 1px `border/strong` outline, 2px away | the same | the same |
| Disabled | on white `surface/grey` with `text/secondary`, on grey `surface/disabled` with `text/inverse` | no fill, `text/secondary`, `border/subtle` | as Primary |
| Loading | Disabled with «Wait…» | the same | the same |

The pointer over an active button is a hand. A button has no error state: the message stands above it.

### Icon button

An action shown by an icon alone; each has a name for screen readers. In code — `IconButton`.

| | Rule |
|---|---|
| Icon | 24, `text/primary`, no frame |
| Pressed area | 40 × 40, corner radius 2: the icon and 8 around it. Takes no room in the layout |
| Pressed area where icons stand close | 32 × 32: in a field, so that its line is not covered; Share and SettingsCog on the phone |
| Hover, Pressed | the area gets a fill: `surface/grey` on white, `surface/light` on grey; the pointer is a hand |
| Focus (keyboard) | 1px `border/strong` outline, 2px away from the icon |

### Field

Label above with an optional hint on the right (both Caption), the box, a message under it (Caption, `error`); 4 between
them. Box: height 40, padding 8 at the sides, 1px frame, corner radius 2, no fill: the background
is the one the field stands on. Value:
Body Large. Icons 24 at the right edge. In code — `src/Field.tsx`.

| State | Label | Value | Frame |
|---|---|---|---|
| Empty | `text/secondary` | placeholder, `text/secondary` | `border/field` |
| Filled | `text/secondary` | `text/primary` | `border/field` |
| Focused | `text/primary` | `text/primary` | `border/strong` |
| Error | `error` | `error` | `error` |

The hint is `text/secondary` in every state. Placeholders: «Enter calendar name», «Enter email», «Enter password», 0.00 for
money, 0 for sessions; a date and a time show the format of the browser.

## Rules

- Errors are red and sit under their own field.
- An action next to a button is a Secondary button; an action on its own is underlined text.
- Calendars alternate grey / white, starting with grey; «+ New» is white (grey while there are no calendars).
- The calendar always fits the screen: no page scroll.

## Voice and tone

- Friendly, with humour: talk to the person, not at them.
  «Are you Benjamin Button, living backwards in time? Sorry, here time only moves forward.»
- Errors say what to do next, never blame: «How much is one session?» rather than «Invalid price».
- One neutral word for what is paid for: **session** (UK заняття, DE Einheit) — a lesson, a training,
  a consultation.
- Every text exists in English, Ukrainian and German.
