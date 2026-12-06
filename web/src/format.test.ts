import { describe, expect, it } from 'vitest'
import { formatCount, formatElapsed, formatGene } from './format'

describe('formatElapsed', () => {
  it('shows minutes and two-digit seconds', () => {
    expect(formatElapsed(0)).toBe('0:00')
    expect(formatElapsed(7)).toBe('0:07')
    expect(formatElapsed(192)).toBe('3:12')
  })

  it('drops fractions of a second', () => {
    expect(formatElapsed(59.99)).toBe('0:59')
  })

  it('adds hours after the first hour', () => {
    expect(formatElapsed(3600)).toBe('1:00:00')
    expect(formatElapsed(3725)).toBe('1:02:05')
  })

  it('treats negative time as zero', () => {
    expect(formatElapsed(-5)).toBe('0:00')
  })
})

describe('formatCount', () => {
  it('groups thousands and rounds to whole numbers', () => {
    expect(formatCount(142)).toBe('142')
    expect(formatCount(48213)).toBe('48,213')
    expect(formatCount(9.6)).toBe('10')
  })
})

describe('formatGene', () => {
  it('shows two decimals', () => {
    expect(formatGene(1)).toBe('1.00')
    expect(formatGene(0.936)).toBe('0.94')
  })

  it('shows a dash when there is no value', () => {
    expect(formatGene(Number.NaN)).toBe('-')
  })
})
