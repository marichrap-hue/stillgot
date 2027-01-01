import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Spec «New fonts»: стилі тексту в коді ті самі, що в специфікації і в документі дизайн-системи;
// екрани вживають лише їх; Inter і Google Fonts більше немає.

const ROOT = new URL('../../', import.meta.url).pathname
const read = (path: string) => readFileSync(ROOT + path, 'utf8')
const css = read('src/index.css')
const screens = readdirSync(`${ROOT}src`)
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => [f, read(`src/${f}`)] as const)

// Стиль: [шрифт, комп'ютер, телефон], розмір / висота рядка — FR-014.
const STYLES: Record<string, [string, string, string]> = {
  Display: ['Kibernetyk Mono', '96 / 110', '40 / 46'],
  Headline: ['Kibernetyk Mono', '36 / 40', '36 / 40'],
  'Title Large': ['Fixel Display', '24 / 32', '18 / 28'],
  'Title Medium': ['Fixel Display', '20 / 28', '20 / 28'],
  'Body Large': ['Fixel Display', '18 / 28', '16 / 24'],
  'Body Medium': ['Fixel Display', '14 / 20', '14 / 20'],
  Caption: ['Fixel Display', '12 / 16', '12 / 16'],
}

const utility = (style: string) => `type-${style.toLowerCase().replace(' ', '-')}`

function inCode(style: string) {
  const block = css.split(`@utility ${utility(style)} {`)[1].split('\n}')[0]
  const [phone, desktop = ''] = block.split('@variant md')
  const family = phone.match(/font-family: var\((--font-\w+)\)/)![1]
  const font = css.match(new RegExp(`${family}: '([^']+)'`))![1]
  const size = (part: string) => part.match(/font-size: ([\d.]+)rem/)?.[1]
  const height = (part: string) => part.match(/line-height: ([\d.]+)(rem)?;/)
  const look = (part: string) => {
    const px = Number(size(part) ?? size(phone)) * 16
    const [, value, rem] = (height(part) ?? height(phone))!
    return `${px} / ${Math.round(rem ? Number(value) * 16 : Number(value) * px)}`
  }
  return [font, look(desktop), look(phone)]
}

const table = (text: string) =>
  Object.fromEntries(
    text
      .split('\n')
      .filter((l) => l.startsWith('|'))
      .map((l) => l.split('|').slice(1, 5).map((c) => c.trim()))
      .filter(([style]) => style in STYLES)
      .map(([style, ...look]) => [style, look]),
  )

describe('text styles', () => {
  it.each(Object.entries(STYLES))('%s', (style, look) => expect(inCode(style)).toEqual(look))

  it('there are no other styles and no sizes of Tailwind', () => {
    expect(css.match(/@utility type-[\w-]+/g)).toEqual(Object.keys(STYLES).map((s) => `@utility ${utility(s)}`))
    expect(css).toContain('--text-*: initial;')
  })

  it('the design system document says the same', () =>
    expect(table(read('docs/design-system.md').split('\n## Type\n')[1].split('\n## ')[0])).toEqual(STYLES))
})

describe('screens use only the styles', () => {
  it.each(screens)('src/%s', (_, code) => {
    expect(code.match(/\btext-(?:xs|sm|base|lg|\d?xl|\[)|\bleading-|\bfont-(?:sans|mono|serif|medium|semibold|bold)\b/g) ?? []).toEqual([])
    for (const [name] of code.matchAll(/\btype-(?:display|headline|title|body|caption)[\w-]*/g))
      expect(Object.keys(STYLES).map(utility)).toContain(name)
  })

  it('no Inter and nothing from Google Fonts', () => {
    for (const text of [css, read('index.html'), read('src/main.tsx')]) expect(text).not.toMatch(/\bInter\b|googleapis|gstatic/)
  })
})
