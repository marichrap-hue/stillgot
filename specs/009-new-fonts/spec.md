# Feature Specification: New fonts

**Feature Branch**: `009-new-fonts`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "New fonts: Kibernetyk Mono and Fixel instead of Inter. Kibernetyk Mono Regular:
the calendar name and the titles of screens (New calendar, Log in, Sign up), the large numbers of the
counters and the number on the Paid badge. Fixel Display Regular: all other text. Both are free, licence OFL.
Size of the name: 40 for all names on the phone, 96 on desktop, as now. A word that does not fit in the line
goes on to the next one and is not cut off. Other sizes, colours, texts and behaviour stay as they are.
Digits that have equal width now keep it. Ukrainian, German and English letters are shown in the new fonts.
The same description of the fonts in Figma, in the design system document and in the code." (translated from
Ukrainian)

> **Source of decisions.** The designer asked for a more interesting free font in the style of the product,
> preferably by a Ukrainian maker. On 2027-01-01 she compared Inter, Kibernetyk Mono, Fixel and both together
> on the calendar screen and chose both together, and then the size 40 for all names on the phone. The same day
> she added two decisions from her review of the kit: the text of every button is 14, and the gap between the
> fields of the day popup is 24. She also asked for one name per style, by its level and not by its place, and
> without duplicates; the seven styles of FR-014 and Body Large for the text in all inputs are confirmed by her.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — A calendar with its own character (Priority: P1)

A person opens a calendar and sees its name and the main numbers in an angular font that goes with the pixel
icons, while days, labels and notes stay easy to read.

**Why this priority**: The calendar is the heart of the product, and this is the change the designer asked for.

**Independent Test**: Open a calendar with sessions on desktop and on the phone: the name, the counters and the
Paid number are in Kibernetyk Mono, everything else is in Fixel Display.

**Acceptance Scenarios**:

1. **Given** an open calendar, **Then** its name, the three counter numbers and the number on the Paid badge
   are in Kibernetyk Mono.
2. **Given** an open calendar, **Then** the word «Paid» and its date, the counter labels, the month, the
   weekdays, the days and the notes in them are in Fixel Display.
3. **Given** a collapsed curtain, **Then** the name on it is in Fixel Display.
4. **Given** the calendar opened by a share link, and «All», **Then** they have the same fonts.
5. **Given** desktop or the phone, **Then** the calendar fits the screen without scrolling, as now.

---

### User Story 2 — Long names fit on the phone (Priority: P1)

A person names a calendar «Англійська» or «Programming» and sees the whole name on the phone.

**Why this priority**: The new font is wider. At today's size a word longer than 7 letters would be cut off by
the edge of the screen.

**Independent Test**: On a phone 375px wide, open calendars named «Yoga», «Англійська», «Programming» and
«Programmieren»: every letter is visible.

**Acceptance Scenarios**:

1. **Given** the phone, **Then** every calendar name and every screen title has the size 40, short or long.
2. **Given** the phone and a name whose words fit in the line, **Then** no word is broken.
3. **Given** a word longer than the line, **When** it is shown, **Then** its end goes on to the next line and no
   letter is cut off.
4. **Given** desktop, **Then** names and titles have the size 96, as now, and rule 3 applies there too.

---

### User Story 3 — Forms and popups in the same fonts (Priority: P2)

A person logs in, creates a calendar or opens a popup and sees the same two fonts.

**Why this priority**: A half-changed product looks like a mistake, but these screens change less than the
calendar.

**Independent Test**: Go through log in, sign up, reset password, «+ New», every popup and the dialog: titles
of screens are in Kibernetyk Mono, all other text in Fixel Display, nothing is in Inter.

**Acceptance Scenarios**:

1. **Given** Log in, Sign up, Reset password, Check your email, New password and New calendar, **Then** the
   title is in Kibernetyk Mono.
2. **Given** any form, popup or the dialog, **Then** labels, values, hints, errors and buttons are in Fixel
   Display, and so are the titles of popups and of the dialog.
3. **Given** a button, a field or a row of a popup, **Then** its text fits as it does now.
4. **Given** any button with a filled background (log in, sign up, «+ New», the dialog, Profile, Calendar
   settings, Share, the day popup), black, red or inactive, **Then** its text has the size 14 and all such
   buttons of full width have the same height.
5. **Given** any two inputs of the product, **Then** the text in them has the same size, 18 on desktop and 16 on
   the phone, and a time such as «06:00 PM» is fully visible.
6. **Given** the day popup, **Then** the gap between its rows of fields and the button is 24.

---

### User Story 4 — One description of the fonts (Priority: P3)

The designer opens the kit and finds which font is used where; Figma, the document and the code say the same.

**Why this priority**: It does not change what people see, but it keeps the kit true.

**Independent Test**: Compare the text styles in Figma, the section «Type» of the design system document and
the product: names, fonts and sizes are equal.

**Acceptance Scenarios**:

1. **Given** the text styles, **When** Figma, the document and the product are compared, **Then** the font and
   the size of each style are equal.
2. **Given** any two styles, **Then** they differ in the font or in the size on desktop; one style may be used in
   many places.

---

### Edge Cases

- **The font has not loaded yet, or cannot be loaded**: text is shown at once in a system font, and everything
  can be read and used.
- **A letter that the new fonts do not have** (another alphabet): it is shown in a system font, never as an
  empty box.
- **The Ukrainian apostrophe**: both ways to type it are readable in names and texts.
- **A name of several words**: it breaks between words first, and inside a word only when the word alone is
  longer than the line.
- **A three-digit number on the Paid badge**: it does not run into «Paid» or the date.
- **Zero**: Kibernetyk Mono has a zero with a stroke. Fixel Display has one only among digits of equal width
  (the payment date, the time of a session), so those zeros differ from the zeros of the days.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The product MUST use two fonts, each in one weight, Regular:

| Font | Used for |
|---|---|
| Kibernetyk Mono | name of the open calendar, titles of screens, numbers of the counters, number on the Paid badge |
| Fixel Display | all other text |

- **FR-002**: Inter MUST NOT be left anywhere in the product.
- **FR-003**: Names of calendars and titles of screens MUST have the size 40 on the phone and 96 on desktop.
- **FR-004**: A word longer than its line MUST continue on the next line. No letter of a name or a title may be
  cut off or leave the screen.
- **FR-005**: Except for FR-003, FR-012, FR-013, FR-014 and FR-015, all sizes, colours, texts and behaviour MUST stay as they
  are. The calendar MUST still fit the screen without scrolling.
- **FR-006**: Digits that have equal width now (counters, number and date on the Paid badge, notes in the days,
  time of a session) MUST keep it.
- **FR-007**: Ukrainian, German and English letters, digits and the euro sign MUST be shown in the new fonts.
- **FR-008**: While a font is loading, or if it cannot be loaded, text MUST be shown in a system font.
- **FR-009**: Both fonts MUST be free for this use, with their licence (SIL Open Font License) respected.
- **FR-010**: The design system document MUST say which font and size each text style has, the same as in Figma
  and in the product.
- **FR-011**: All of the above and below MUST work on desktop and on the phone.
- **FR-012**: The text of every button with a filled background MUST have the size 14 (style Body Medium), on desktop
  and on the phone. The size 18 MUST NOT be used for buttons.
- **FR-013**: The gap between the rows of fields and the button in the day popup MUST be 24. The step 20 MUST NOT
  be left in the product, as it is not in the spacing scale of the kit.
- **FR-014**: The product MUST have these text styles and no others, with the same names in Figma, in the document
  and in the code:

| Style | Font | Desktop | Phone | Used for |
|---|---|---|---|---|
| Display | Kibernetyk Mono | 96 / 110 | 40 / 46 | calendar name, titles of screens |
| Headline | Kibernetyk Mono | 36 / 40 | 36 / 40 | counters, number on the Paid badge |
| Title Large | Fixel Display | 24 / 32 | 18 / 28 | month name |
| Title Medium | Fixel Display | 20 / 28 | 20 / 28 | name on a collapsed curtain |
| Body Large | Fixel Display | 18 / 28 | 16 / 24 | text in every input, «Paid» and its date, rows of Profile and Calendar settings, notes on a screen, day number, «Month» |
| Body Medium | Fixel Display | 14 / 20 | 14 / 20 | buttons, text of popups, text actions, notes in the days |
| Caption | Fixel Display | 12 / 16 | 12 / 16 | labels, hints, errors, weekdays |

- **FR-015**: The input MUST be one component with one look of text wherever it stands (forms, the dialog, popups):
  label and hint Caption, the text inside Body Large, the error Caption. This covers text, number, password, date
  and time fields, lists (currency, calendar) and the field with the share link.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On every screen 100% of texts are in one of the two new fonts, by the table of FR-001.
- **SC-002**: On a phone 375px wide, names with words up to 11 letters fit in one line per word, and 0 letters
  of any longer name are cut off.
- **SC-003**: No label, button or number that fits today is cut off or overlaps another one because of the new
  fonts, on desktop and on the phone.
- **SC-004**: Every text style has the same font and size in Figma, in the document and in the product.
- **SC-005**: On all screens, 100% of buttons have the text size 14, and every gap is a step of the spacing scale.
- **SC-006**: The product costs as much as before: nothing.

## Assumptions

- «Phone» and «desktop» are divided at the same width as today.
- The month name and the names on collapsed curtains belong to «all other text», as in the picture the designer
  chose.
- Text styles in Figma are changed by the designer; the code does not wait for them.
- The settings cog at the edge of the phone screen is cut off today already. It belongs to roadmap item 15
  («Improve the mobile experience») and is not part of this feature.
- The Paid badge is not a button: «Paid» and the date are Body Large, 18 on desktop and 16 on the phone.
- With Body Large, the text in the inputs of the forms and of the dialog becomes 18 instead of 24, on the phone 16;
  the time fields of the day popup stay 18, on the phone 16; the share link becomes 18 instead of 14, on the
  phone 16. The Paid badge and the rows of Profile and Calendar settings become 16 on the phone instead of 18.
- In Figma a style has one size, so the three styles with another size on the phone have a pair with «/Mobile» in
  the name.
- Buttons become lower with the smaller text; the height is that of the buttons in the day popup today.
- The document also gets the sizes that differ on desktop and on the phone: day number 18 and 16, month name 24
  and 18. They are so in the product already.
- Different spacing for desktop and the phone is described with roadmap item 15.
