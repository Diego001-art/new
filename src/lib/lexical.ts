type LNode = { type?: string; text?: string; children?: LNode[] }

/** Плоский текст из Lexical-состояния (для коротких описаний в карточках). */
export function lexicalToText(state: unknown): string {
  const root = (state as { root?: LNode } | null)?.root
  if (!root) return ''
  const walk = (n: LNode): string =>
    n.text ?? (n.children ? n.children.map(walk).join(n.type === 'root' ? ' ' : '') : '')
  return walk(root).replace(/\s+/g, ' ').trim()
}
