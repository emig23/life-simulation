import { describe, expect, it } from 'vitest'
import { labelsFit, traitDomain } from './scales'

describe('traitDomain', () => {
  it('always includes the starting value of 1.0', () => {
    const [low, high] = traitDomain([[1.4, 1.6, 1.8]], 4)
    expect(low).toBeLessThanOrEqual(1)
    expect(high).toBeGreaterThanOrEqual(1.8)
  })

  it('leaves room around values that have barely moved', () => {
    const [low, high] = traitDomain([[1, 1, 1]], 4)
    expect(low).toBeLessThanOrEqual(0.9)
    expect(high).toBeGreaterThanOrEqual(1.1)
  })

  it('ignores missing values from moments with no creatures', () => {
    const [low, high] = traitDomain([[0.8, Number.NaN, 1.2]], 4)
    expect(Number.isFinite(low)).toBe(true)
    expect(Number.isFinite(high)).toBe(true)
  })

  it('never goes below zero', () => {
    expect(traitDomain([[0.2, 0.25]], 4)[0]).toBeGreaterThanOrEqual(0)
  })
})

describe('labelsFit', () => {
  it('fits labels that are far enough apart, in any order', () => {
    expect(labelsFit([100, 20, 60], 14)).toBe(true)
  })

  it('rejects labels that would overlap', () => {
    expect(labelsFit([100, 90, 20], 14)).toBe(false)
  })

  it('fits a single label', () => {
    expect(labelsFit([50], 14)).toBe(true)
  })
})
