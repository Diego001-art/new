/**
 * Проверка admin/config.yml против файлов content/: npm run check:cms
 * - YAML парсится; у каждого поля есть label и hint;
 * - ключи в файлах ⊆ полей конфига; обязательные поля конфига заполнены в каждом файле;
 * - значения select из options, relation ссылаются на существующие записи, image указывает на существующий файл.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const err = (file, msg) => errors.push(`${file}: ${msg}`)

const config = YAML.parse(fs.readFileSync(path.join(ROOT, 'admin/config.yml'), 'utf8'))
for (const k of ['backend', 'media_folder', 'public_folder', 'collections']) if (!config[k]) errors.push(`config.yml: нет ключа ${k}`)
if (config.backend?.name !== 'github') errors.push('config.yml: backend.name должен быть github')
if (!fs.existsSync(path.join(ROOT, config.media_folder))) errors.push(`config.yml: нет папки media_folder ${config.media_folder}`)

const collections = new Map(config.collections.map((c) => [c.name, c]))
const slugsOf = (c) =>
  c.folder
    ? fs.existsSync(path.join(ROOT, c.folder))
      ? fs.readdirSync(path.join(ROOT, c.folder)).filter((f) => /\.(json|md)$/.test(f)).map((f) => f.replace(/\.(json|md)$/, ''))
      : []
    : []

function readFile(rel, format) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8')
  if (format === 'json') return { data: JSON.parse(src), body: undefined }
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!m) throw new Error('нет frontmatter')
  return { data: YAML.parse(m[1]) ?? {}, body: m[2].trim() }
}

const empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)

function checkField(file, p, f, v) {
  if (empty(v)) return
  const where = `${p}${f.name}`
  const w = f.widget ?? 'string'
  const items = (x) => (Array.isArray(x) ? x : [x])
  if (w === 'object') {
    if (typeof v !== 'object' || Array.isArray(v)) return err(file, `${where}: ожидается объект`)
    return checkObject(file, `${where}.`, f.fields ?? [], v)
  }
  if (w === 'list') {
    if (!Array.isArray(v)) return err(file, `${where}: ожидается список`)
    v.forEach((it, i) => {
      if (f.fields) {
        if (typeof it !== 'object' || it === null) return err(file, `${where}[${i}]: ожидается объект`)
        checkObject(file, `${where}[${i}].`, f.fields, it)
      } else if (f.field) checkField(file, `${where}[${i}].`, { ...f.field, name: '' }, it)
    })
    return
  }
  if (w === 'number' && typeof v !== 'number') err(file, `${where}: ожидается число, а не «${v}»`)
  if (w === 'boolean' && typeof v !== 'boolean') err(file, `${where}: ожидается true/false`)
  if (w === 'select') {
    const opts = (f.options ?? []).map((o) => (typeof o === 'object' ? o.value : o))
    if (Boolean(f.multiple) !== Array.isArray(v)) err(file, `${where}: multiple не соответствует значению`)
    for (const x of items(v)) if (!opts.includes(x)) err(file, `${where}: значение «${x}» не из options`)
  }
  if (w === 'relation') {
    const target = collections.get(f.collection)
    if (!target) return err(file, `${where}: нет коллекции ${f.collection}`)
    if (Boolean(f.multiple) !== Array.isArray(v)) err(file, `${where}: multiple не соответствует значению`)
    const slugs = slugsOf(target)
    for (const x of items(v)) if (!slugs.includes(x)) err(file, `${where}: нет записи «${x}» в ${target.folder}`)
  }
  if (w === 'image' && (typeof v !== 'string' || !fs.existsSync(path.join(ROOT, v.replace(/^\/+/, ''))))) err(file, `${where}: файл «${v}» не найден`)
  if ((w === 'string' || w === 'text' || w === 'markdown') && typeof v !== 'string') err(file, `${where}: ожидается строка`)
}

function checkObject(file, p, fields, data) {
  const names = new Set(fields.map((f) => f.name))
  for (const k of Object.keys(data)) if (!names.has(k)) err(file, `${p}${k}: поля нет в config.yml`)
  for (const f of fields) {
    const v = data[f.name]
    if (f.required !== false && empty(v) && f.widget !== 'boolean') err(file, `${p}${f.name}: обязательное по config.yml поле пусто`)
    checkField(file, p, f, v)
  }
}

function checkConfigFields(where, fields) {
  for (const f of fields) {
    if (!f.label) errors.push(`${where}.${f.name}: нет label`)
    if (!f.hint) errors.push(`${where}.${f.name}: нет hint`)
    if (f.fields) checkConfigFields(`${where}.${f.name}`, f.fields)
    if (f.field) checkConfigFields(`${where}.${f.name}`, [{ ...f.field, hint: f.field.hint || 'ok' }])
  }
}

let checked = 0
for (const c of config.collections) {
  if (!c.label) errors.push(`${c.name}: нет label`)
  const targets = []
  if (c.files) {
    for (const f of c.files) targets.push({ rel: f.file, format: f.format ?? 'json', fields: f.fields })
    for (const f of c.files) checkConfigFields(`${c.name}.${f.name}`, f.fields)
  } else {
    checkConfigFields(c.name, c.fields)
    const dir = path.join(ROOT, c.folder)
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.' + c.extension)) : []
    for (const f of files) targets.push({ rel: `${c.folder}/${f}`, format: c.format === 'json' ? 'json' : 'frontmatter', fields: c.fields, folder: c })
  }
  for (const t of targets) {
    let parsed
    try {
      parsed = readFile(t.rel, t.format)
    } catch (e) {
      err(t.rel, `не читается: ${e.message}`)
      continue
    }
    checked++
    const data = { ...parsed.data }
    if (parsed.body !== undefined && parsed.body !== '') data.body = parsed.body
    checkObject(t.rel, '', t.fields, data)
    if (t.folder) {
      const slug = path.basename(t.rel).replace(/\.[^.]+$/, '')
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) err(t.rel, 'имя файла должно быть латиницей, цифрами и дефисами')
      if (c.name === 'courses' && slug !== `${parsed.data.subject}-${parsed.data.level}`) err(t.rel, 'имя файла курса должно быть <предмет>-<уровень>')
    }
  }
}

if (errors.length) {
  console.error(`[check-cms] ${errors.length} problem(s):\n` + errors.slice(0, 80).join('\n'))
  process.exit(1)
}
console.log(`[check-cms] OK: ${config.collections.length} collections, ${checked} files`)
