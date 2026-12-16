import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Оплачене заняття всюди називається «session» (spec FR-012). Слова «lesson» і «class» як його назва
// не лишаються в коді. Не рахуються: атрибут `className` і службове слово мови `class X extends`.

const SRC = new URL('../../src/', import.meta.url).pathname

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? files(path) : /\.(tsx?|json|css)$/.test(name) ? [path] : []
  })
}

function offences(text: string) {
  return text
    .split('\n')
    .map((line, i) => ({ line: i + 1, text: line }))
    .filter(({ text }) => {
      const cleaned = text.replace(/className/g, '').replace(/\bclass\s+\w+\s+extends\b/g, '')
      return /lesson|class/i.test(cleaned)
    })
}

describe('naming: «session», never «lesson» or «class»', () => {
  it.each(files(SRC).map((f) => [f.slice(SRC.length), f]))('src/%s', (_, path) => {
    expect(offences(readFileSync(path, 'utf8'))).toEqual([])
  })
})
