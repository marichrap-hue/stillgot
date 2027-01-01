# Quickstart: New fonts

```bash
npm install
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run test:e2e
npm run build
```

Expected: everything passes; `dist` has the font files and no address of Google Fonts.

By eye (`npm run dev`, desktop and a phone 375px wide):

1. A calendar: name, counters and Paid number are angular, all other text is Fixel; no scrolling.
2. Names «Yoga», «Англійська», «Programming», «Programmieren», «Sprachunterricht»: every letter is visible.
3. Log in, sign up, «+ New», every popup, the dialog: text in all inputs has one size, all buttons one height.
4. Day popup: 24 between the fields and the button; the time is fully visible.
