import fs from 'node:fs'
import path from 'node:path'
import YAML from 'yaml'

/** Контент сайта лежит файлами в content/ (правится через админку /admin на GitHub Pages или вручную). */
export const CONTENT_DIR = path.resolve(process.cwd(), 'content')

export type Entry<T = Record<string, unknown>> = { slug: string; file: string; data: T; body: string }

export function readJson<T = Record<string, unknown>>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, rel), 'utf8')) as T
}

/** Файл .md: YAML-frontmatter между `---` и markdown-тело. */
export function parseMarkdown(src: string, file = ''): { data: Record<string, unknown>; body: string } {
  const m = src.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!m) return { data: {}, body: src.trim() }
  try {
    return { data: (YAML.parse(m[1]) ?? {}) as Record<string, unknown>, body: m[2].trim() }
  } catch (e) {
    throw new Error(`${file}: ошибка в YAML: ${(e as Error).message}`)
  }
}

/** Все записи папки content/<dir>: *.json или *.md. slug = имя файла без расширения. */
export function readEntries<T = Record<string, unknown>>(dir: string): Entry<T>[] {
  const abs = path.join(CONTENT_DIR, dir)
  if (!fs.existsSync(abs)) return []
  return fs
    .readdirSync(abs)
    .filter((f) => /\.(json|md)$/.test(f))
    .sort()
    .map((f) => {
      const file = `content/${dir}/${f}`
      const src = fs.readFileSync(path.join(abs, f), 'utf8')
      const slug = f.replace(/\.(json|md)$/, '')
      if (f.endsWith('.json')) {
        try {
          return { slug, file, data: JSON.parse(src) as T, body: '' }
        } catch (e) {
          throw new Error(`${file}: ошибка в JSON: ${(e as Error).message}`)
        }
      }
      const { data, body } = parseMarkdown(src, file)
      return { slug, file, data: data as T, body }
    })
}
