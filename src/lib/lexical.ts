type LNode = { type?: string; text?: string; children?: LNode[] }

/** Плоский текст из Lexical-состояния (для коротких описаний в карточках). */
export function lexicalToText(state: unknown): string {
  const root = (state as { root?: LNode } | null)?.root
  if (!root) return ''
  const walk = (n: LNode): string =>
    n.text ?? (n.children ? n.children.map(walk).join(n.type === 'root' ? ' ' : '') : '')
  return walk(root).replace(/\s+/g, ' ').trim()
}

/** Lexical-состояние из абзацев простого текста (для seed). */
export function textToLexical(paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
      })),
    },
  }
}

export type Block = { h2: string } | { h3: string } | { p: string } | { ul: string[] }

const text = (t: string) => ({ type: 'text', text: t, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const base = { format: '', indent: 0, version: 1, direction: 'ltr' }

/** Lexical-состояние из блоков: H2/H3, абзацы, маркированные списки (для seed). */
export function blocksToLexical(blocks: Block[]) {
  const children = blocks.map((b) => {
    if ('h2' in b) return { ...base, type: 'heading', tag: 'h2', children: [text(b.h2)] }
    if ('h3' in b) return { ...base, type: 'heading', tag: 'h3', children: [text(b.h3)] }
    if ('p' in b) return { ...base, type: 'paragraph', textFormat: 0, children: [text(b.p)] }
    return {
      ...base,
      type: 'list',
      listType: 'bullet',
      tag: 'ul',
      start: 1,
      children: b.ul.map((t, i) => ({ ...base, type: 'listitem', value: i + 1, children: [text(t)] })),
    }
  })
  return { root: { type: 'root', ...base, children } }
}
