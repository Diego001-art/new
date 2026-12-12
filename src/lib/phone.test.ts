import { describe, expect, it } from 'vitest'
import { phoneE164 } from './constants'

describe('phoneE164', () => {
  it('normalizes display formats', () => {
    expect(phoneE164('8 (986) 734-62-59')).toBe('+79867346259')
    expect(phoneE164('+7 986 734-62-59')).toBe('+79867346259')
    expect(phoneE164('+79867346259')).toBe('+79867346259')
  })
  it('rejects placeholders and junk', () => {
    expect(phoneE164('[Телефон]')).toBeNull()
    expect(phoneE164('123')).toBeNull()
    expect(phoneE164(null)).toBeNull()
  })
})
