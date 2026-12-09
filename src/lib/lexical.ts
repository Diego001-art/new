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
