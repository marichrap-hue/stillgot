# Composed components

Measured in the code on 2027-01-02. One component at a time: described, shown, confirmed, then changed on the site.

| Component | Status |
|---|---|
| Rows of Profile and Calendar settings (in the code `MenuRow`) | not in the kit: a wrong pattern (the designer, 2027-01-02), goes away with item 28 of the roadmap |
| Calendar header | confirmed by the designer and made on 2027-01-02 |
| Popup header | not a component of its own: a title and a close icon, a part of Dialog, described with it |
| List item | confirmed by the designer and made on 2027-01-02 |
| App bar | the designer decides whether it is a component of its own |
| Anything for the phone | not here: the phone is redesigned as a whole, item 15 of the roadmap |
| Curtain | not here: the designer is going to change it |

## Calendar header

**Purpose**: which month is open, going to another one, actions of this calendar. Desktop only.

**Now**: ChevronLeft, month (Title Large), ChevronRight, 8 apart; right «Month» (Body Large) with ChevronDown, Share,
SettingsCog, 24 apart; 12 above.

**What breaks the standard**:

1. «Month» looks like a dropdown and does not open.
2. Share and SettingsCog stand 24 apart, the same icons in the App bar 16.
3. The arrow to the next month moves with the length of the name: «May», «September».

**Confirmed**:

| Part | Look |
|---|---|
| Month | ChevronLeft, name, ChevronRight, 8 apart. The name has a fixed width, that of the longest month, and stands in the middle: the arrows never move |
| Dropdown «Month» | Body Large with ChevronDown, 8 apart; a press opens the list 8 below, right edges aligned |
| Share, SettingsCog | Icon buttons, 16 apart; 24 from the dropdown. «All» and «View only» do not have them |

The list of the dropdown, 1px `border/strong`, padding of an option 12 and 16, Body Large, the colours of Option:

| Option | Look |
|---|---|
| Month, selected | `surface/inverse`, `text/inverse` |
| Week, disabled | `surface/grey`, `text/secondary`, right «Coming soon» (Caption); does not react. Becomes active with the week view, item 3 of the roadmap |

Arrows on both sides of the month: Attio, ActiveCollab, Zencal, Midday. Both arrows before the month (Jobber, Proton,
Front, SimplePractice) come with a button «Today», which we do not have. The designer chose both sides, 2027-01-02.

On the phone the month is short, «Dec 2026»: with the full name SettingsCog did not fit the screen (the designer,
2027-01-02). The name keeps its own width there and the distances stay: the phone is redesigned separately.

### New texts

| Key | EN | UK | DE |
|---|---|---|---|
| View, selected | Month | Місяць | Monat |
| View, disabled | Week | Тиждень | Woche |
| Note of a view that is not built yet | Coming soon | Скоро буде | Kommt bald |
| Action of a passed session | Remove | Прибрати | Entfernen |
| Question after it | Remove session? | Прибрати заняття? | Einheit entfernen? |

## List item

**Purpose**: one session in the list of a day, in the Popover of the day. Only the row itself: what opens after Edit and
Cancel is a flow and is not described here.

**Now**: primary text — the time, secondary text — Passed or Planned, `text/secondary`, in «All» the name of the calendar
before it; actions Edit and Cancel (Text action) at the right edge. Body Medium, 12 between the parts, 12 above and below,
16 at the sides, a line `border/subtle` between the items.

**What breaks the standard**:

1. In «All» a long name pushes the state out: «German wit…», nobody sees Passed or Planned.
2. A passed session has the action Cancel: what is over cannot be cancelled. The action itself is needed: a session
   becomes Passed by the clock, and the one that did not happen is removed, its paid session is free again.
3. The time of a passed session is black; in the days and in the counters what is over is grey.

**Confirmed**:

| Part | Look |
|---|---|
| Primary text | the time or «No time»; Planned `text/primary`, Passed `text/secondary` |
| Secondary text | Passed or Planned, `text/secondary` |
| Supporting text, only in «All» | the calendar on a line of its own, Caption, `text/secondary`; only this line may be cut |
| Actions | Planned — Edit, Cancel; Passed — Edit, Remove; in the middle of the height |

Spacing stays. The item itself is not pressed, so it has no hover.
