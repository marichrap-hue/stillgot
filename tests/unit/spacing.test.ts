import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Spec «Kit by the standards»: кожен відступ у коді — крок шкали; документ описує ті самі кроки,
// що й специфікація (FR-003).

const ROOT = new URL('../../', import.meta.url).pathname
const read = (path: string) => readFileSync(ROOT + path, 'utf8')
const screens = readdirSync(`${ROOT}src`)
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => [f, read(`src/${f}`)] as const)

const steps = (text: string) =>
  text
    .split('\n')
    .filter((l) => l.startsWith('| `spacing/'))
    .map((l) => l.split('|').slice(1, 4).map((c) => c.trim()))
const SCALE = steps(read('specs/010-kit-standards/spec.md'))

describe('spacing scale', () => {
  it('has eight steps, each with its value and a description', () => {
    expect(SCALE).toHaveLength(8)
    for (const [name, value, description] of SCALE) {
      expect(Number(value)).toBe(Number(name.match(/\d+/)![0]) * 4)
      expect(description).not.toBe('')
    }
  })

  it('is the same in the design system document', () => expect(steps(read('docs/design-system.md'))).toEqual(SCALE))

  it.each(screens)('src/%s uses only its steps', (_, code) => {
    const allowed = ['0', 'auto', ...SCALE.map(([name]) => name.match(/\d+/)![0])]
    const used = [...code.matchAll(/(?<![\w-])-?(?:gap|gap-x|gap-y|space-x|space-y|[pm][xytblr]?)-(\[[^\]]+\]|[\d.]+|px|auto)(?![\w-])/g)]
    for (const [whole, step] of used) expect(allowed, whole).toContain(step)
  })
})
