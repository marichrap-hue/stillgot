# Quickstart: how to check the new colours

## Automatic

```bash
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run test:e2e
npm run build
```

Expected: all pass. `tests/unit/colours.test.ts` covers US3, the contrast and the old names;
`tests/e2e/colours.spec.ts` covers US1 and US2 on desktop and mobile.

## One time: only colours changed (SC-005)

Record position and size of every element before and after (research, R7). Expected: 0 differences.

## By eye

Start the site with `npm run dev`, open http://localhost:3100. Look on desktop and on the phone.

1. **Log in**, before signing in: grey background. A wrong password shows a dark red text. While the site
   answers, the button is Gray 300 with white text.
2. **Grey calendar**: a passed day is white, a planned one black, lines between weeks are visible.
3. **White calendar**: a passed day is grey, a planned one black, lines are visible.
4. **Counters**: the number of «Planned» is grey, its label darker.
5. **A day** on a grey calendar: the popup is white; when «To» is earlier than «From», or while waiting, its
   button is Gray 100 with dark grey text.
6. **Profile**, **Calendar settings**, **Share**: white, black border; the delete bar is dark red.
7. **«Sessions don't divide evenly»**: Price 30, Sessions empty, Amount 100. White dialog; with an empty
   field «Apply» is light grey.
8. **Share link** in a private window: the same colours as in the calendar.

## Figma (designer)

Compare the variables with FR-001 and FR-002: same names, same values, `surface/disabled` included.
