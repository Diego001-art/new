/** Каноничный путь: нижний регистр (кроме %XX), без дублей «//» и без завершающего слэша. */
export const normalizePath = (p: string): string =>
  (p.replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/').replace(/(%[0-9A-Fa-f]{2})|[A-Z]+/g, (m, enc) => (enc ? m : m.toLowerCase()))
