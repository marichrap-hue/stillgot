import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Spec «New colours in two levels»: палітра й ролі в коді ті самі, що в документі дизайн-системи
// (кольори наведення й рамку поля додала spec «Kit by the standards»); екрани вживають лише ролі; текст читається на своєму фоні (WCAG 2.2 AA).

const ROOT = new URL('../../', import.meta.url).pathname
const css = readFileSync(`${ROOT}src/index.css`, 'utf8')
const doc = readFileSync(`${ROOT}docs/design-system.md`, 'utf8')
const screens = readdirSync(`${ROOT}src`)
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => [f, readFileSync(`${ROOT}src/${f}`, 'utf8')] as const)

const PALETTE: Record<string, string> = {
  White: '#FCFCFA',
  'Gray 100': '#E5E5E3',
  'Gray 300': '#B2B2B1',
  'Gray 500': '#80807E',
  'Gray 700': '#4D4D4B',
  'Gray 900': '#1A1A19',
  'Red 700': '#C41B17',
  'Red 900': '#8F1411',
}

const ROLES: Record<string, string> = {
  'text/primary': 'Gray 900',
  'text/secondary': 'Gray 700',
  'text/muted': 'Gray 500',
  'text/inverse': 'White',
  'surface/light': 'White',
  'surface/grey': 'Gray 100',
  'surface/inverse': 'Gray 900',
  'surface/inverse-hover': 'Gray 700',
  'surface/disabled': 'Gray 300',
  'border/strong': 'Gray 900',
  'border/field': 'Gray 500',
  'border/subtle': 'Gray 300',
  error: 'Red 700',
  'error-hover': 'Red 900',
}

const paletteVar = (name: string) => `--${name.toLowerCase().replace(' ', '-')}`
const roleVar = (role: string) =>
  `--${role
    .replace(/^text\//, 'text-color-')
    .replace(/^surface\//, 'background-color-surface-')
    .replace(/^border\//, 'border-color-')
    .replace(/^error/, 'color-error')}`

const valueOf = (variable: string) => css.match(new RegExp(`^\\s*${variable}: ([^;]+);`, 'm'))?.[1]

describe('palette and roles in the code', () => {
  it.each(Object.entries(PALETTE))('%s is %s', (name, value) => {
    expect(valueOf(paletteVar(name))?.toUpperCase()).toBe(value)
  })

  it.each(Object.entries(ROLES))('%s is %s', (role, name) => {
    expect(valueOf(roleVar(role))).toBe(`var(${paletteVar(name)})`)
  })

  it('there are no other colours: no old names, none of Tailwind', () => {
    expect(css.match(/#[0-9a-f]{3,8}\b/gi)).toHaveLength(Object.keys(PALETTE).length)
    expect(valueOf('--color-\\*')).toBe('initial')
    expect(css.match(/^\s*--color-[a-z-]+/gm)?.map((v) => v.trim())).toEqual(['--color-error', '--color-error-hover'])
  })
})

describe('the design system document equals the code', () => {
  const rows = (heading: string) =>
    doc
      .split(`### ${heading}\n`)[1]
      .split('\n#')[0]
      .split('\n')
      .filter((l) => l.startsWith('|'))
      .slice(2)
      .map((l) => l.split('|').slice(1, 3).map((c) => c.trim().replaceAll('`', '')))

  it('palette', () => expect(Object.fromEntries(rows('Palette'))).toEqual(PALETTE))
  it('roles', () => expect(Object.fromEntries(rows('Roles'))).toEqual(ROLES))
})

describe('screens use only roles', () => {
  const PREFIX = '(?:bg|text|border|outline|fill|stroke|ring|divide|decoration|accent|caret)'
  const OLD = new RegExp(`\\b(?:${PREFIX}-(?:ink|paper|strip|passed|weekday|line)|(?:bg|border)-muted)\\b`, 'g')
  const OWN = new RegExp(`\\b${PREFIX}-(?:white|black|(?:gray|red)-\\d+)\\b|--(?:white|gray-\\d+|red-\\d+)\\b|#[0-9a-f]{6}\\b|\\brgba?\\(`, 'gi')

  it.each(screens)('src/%s', (_, code) => {
    expect(code.match(OLD) ?? []).toEqual([])
    expect(code.match(OWN) ?? []).toEqual([])
  })

  it('text/muted stands only on large numbers, from 24px', () => {
    const lines = screens.flatMap(([, code]) => code.split('\n').filter((l) => l.includes('text-muted')))
    expect(lines.length).toBeGreaterThan(0)
    for (const l of lines) expect(l).toMatch(/\btype-(?:headline|display)\b/)
  })
})

describe('contrast', () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contrast = (a: string, b: string) => {
    const [dark, light] = [a, b].map((role) => luminance(PALETTE[ROLES[role]])).sort((x, y) => x - y)
    return (light + 0.05) / (dark + 0.05)
  }

  // Білий на surface/disabled (2.1) сюди не входить: текст неактивної кнопки — виняток WCAG 1.4.3.
  it.each([
    ['text/primary', 'surface/light', 4.5],
    ['text/primary', 'surface/grey', 4.5],
    ['text/secondary', 'surface/light', 4.5],
    ['text/secondary', 'surface/grey', 4.5],
    ['text/muted', 'surface/light', 3],
    ['text/muted', 'surface/grey', 3],
    ['border/field', 'surface/light', 3],
    ['border/field', 'surface/grey', 3],
    ['text/inverse', 'surface/inverse', 4.5],
    ['text/inverse', 'surface/inverse-hover', 4.5],
    ['text/inverse', 'error', 4.5],
    ['text/inverse', 'error-hover', 4.5],
    ['error', 'surface/light', 4.5],
    ['error', 'surface/grey', 4.5],
  ])('%s on %s: at least %s', (textRole, surface, norm) => {
    expect(contrast(textRole, surface)).toBeGreaterThanOrEqual(norm)
  })
})
