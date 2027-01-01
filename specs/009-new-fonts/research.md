# Research: New fonts

**R1. Where the font files are kept.** Decision: npm packages `@fontsource/fixel-display` and
`@fontsource/kibernetyk-mono`; the build puts the files next to the site. Rationale: Fixel is not on Google Fonts;
no request to a third party; the version is fixed in `package-lock.json`. Alternatives: a public CDN (one more
service that can fail), files copied into the repository by hand (no version, more to look after).

**R2. What is loaded.** Decision: weight 400 only. The packages split it by alphabet, and the browser takes only
the parts a page needs. `font-display: swap` shows the system font until then (FR-008).

**R3. One name per style.** Decision: `type-display`, `type-headline`, `type-title-large`, `type-title-medium`,
`type-body-large`, `type-body-medium`, `type-caption`. Each sets font, size and line height, and the phone size
where it differs. Tailwind's `text-xs` … `text-9xl` are switched off (`--text-*: initial`). Rationale: FR-014 asks
for the same names everywhere and no others. Alternative: `text-lg md:text-2xl` on every place, which is how the
sizes drifted apart before.

**R4. Long names.** Decision: a title is never wider than its line and breaks inside a word only when the word
alone is longer (`overflow-wrap`). No automatic hyphen: the language of a name is not known.

**R5. Inputs.** Decision: `Field` also serves the time fields, a new `SelectField` serves the lists, and the share
link, which has no visible label, takes the same look from one constant.

**R6. Licence.** Both are SIL Open Font License 1.1: free for a site, the files must keep the notice. The licence
text is in both packages.
