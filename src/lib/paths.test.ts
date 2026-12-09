import { describe, expect, it } from 'vitest'
import { normalizePath } from './paths'

describe('normalizePath', () => {
  it('lowercases and strips trailing slash', () => {
    expect(normalizePath('/Predmety/')).toBe('/predmety')
    expect(normalizePath('/uchitelya/Uchitel-1')).toBe('/uchitelya/uchitel-1')
    expect(normalizePath('//blog//post/')).toBe('/blog/post')
    expect(normalizePath('/')).toBe('/')
  })
  it('keeps percent-encoding intact', () => {
    expect(normalizePath('/blog/%D0%BF%D1%80')).toBe('/blog/%D0%BF%D1%80')
  })
})
