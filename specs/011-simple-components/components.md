# Simple components: Option, Paid badge, Counter, Day

Measured on 2027-01-01 at 1280 × 800 and 375 × 812. **Status**: confirmed by the designer and made on
2027-01-01.

## Option

**Purpose**: one choice of two in the dialog «Sessions don't divide evenly».

**Now**: label (Caption), result (Body Large), padding 8, 4 between them, rows share a black frame.

**What breaks the standard**: no hover and pressed; square corners between fields and a button with corners 2; the
rows without a result still show a hand.

| State | Background | Text |
|---|---|---|
| Default | `surface/light` | `text/primary` |
| Selected | `surface/inverse` | `text/inverse` |
| No result | `surface/grey`, does not react | `text/secondary` |
| Focus | the shared frame, 2px away | — |

Corner radius 2 on the whole block. Padding 12, no gap between label and result: they read as one. The pointer over a row
not chosen is a hand, without a fill of its own.

## Paid badge

**Purpose**: how many sessions are paid and when. It is not pressed.

**Now**: 224 × 56, padding 8, number Headline, «Paid» and the date Body Large, white on `surface/inverse`.

**What breaks the standard**: square corners. Corner radius 2, the rest stays.

## Counter

**Purpose**: Passed, Planned, Not scheduled.

**Now**: label Caption, number Headline, 4 between them, 24 between the counters, 12 above and below.

**What breaks the standard**: the colours are opposite to the calendar. In a day Passed is grey and Planned is black;
in the counters Passed is black and Planned is grey.

| Counter | Label | Number |
|---|---|---|
| Passed | `text/secondary` | `text/muted` |
| Planned | `text/primary` | `text/primary` |
| Not scheduled | `text/primary` | `text/primary` |

## Day

**Purpose**: a day of the month with its sessions; opens the popup of the day.

**Now**: number Body Large, sessions Body Medium, padding 8, on the phone 4, a line `border/subtle` above, Pencil on a
planned day on desktop.

**What breaks the standard**:

1. Focus from the keyboard is not seen at all.
2. Hover only on an empty day, in a colour that is not a role (black at 5%); a passed and a planned day do not react.
3. The pointer is not a hand.
4. Sessions stand 4 to the right of the number.
5. On the phone the time is cut: «18:…».
6. Three or more sessions in a day are squeezed until nobody can read them.

| State | Empty | Passed | Planned |
|---|---|---|---|
| Default | no fill, `text/primary` | `surface/grey` on white, `surface/light` on grey, `text/secondary` | `surface/inverse`, `text/inverse` |
| Hover, Pressed | 1px frame `border/field` inside | the same frame | `surface/inverse-hover` |
| Focus | 1px frame `border/strong` inside | the same frame | 1px frame `text/inverse`, 2 inside the edge |

Square corners: days are cells of one table. Sessions start under the number, without the extra 4. On the phone a session
shows only its time; without a time the fill alone says that there is a session. Screen readers hear the whole text.
In view only a day has no hover, no focus and no hand.

Sessions stand in the order of their time, those without a time last. How many are seen depends on the height of the day:

| Sessions | In the day |
|---|---|
| All fit | all of them |
| More than fit | as many as fit, the last line says «+3 more», on the phone «+3» |
| Several, room for one line | only how many: «×3» |
| No room for a line (a very low screen) | nothing, the fill alone |
| On the phone, several and one of them without a time | only how many: «×3» |

Between sessions 4, on the phone 0. The whole list is in the popup of the day, one press away; there is no list on hover, the phone has none. Chosen by the
designer on 2027-01-01 over «4 planned» without times.

### New texts

| Key | EN | UK | DE |
|---|---|---|---|
| Day, sessions that do not fit | +{count} more | ще {count} | +{count} weitere |
