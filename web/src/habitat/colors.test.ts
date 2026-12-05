import { describe, expect, it } from 'vitest'
import {
  BERRY_COLORS,
  FAST_COLOR,
  SLOW_COLOR,
  berryColor,
  mixColors,
  speedColor,
  toCssColor,
} from './colors'

describe('mixColors', () => {
  it('returns the start and end colors at 0 and 1', () => {
    expect(mixColors(0x000000, 0xffffff, 0)).toBe(0x000000)
    expect(mixColors(0x000000, 0xffffff, 1)).toBe(0xffffff)
  })

  it('mixes each channel separately', () => {
    expect(mixColors(0x000000, 0x204060, 0.5)).toBe(0x102030)
  })
})

describe('speedColor', () => {
  it('is sand at the slow end and ember at the fast end', () => {
    expect(speedColor(0.5)).toBe(SLOW_COLOR)
    expect(speedColor(3.0)).toBe(FAST_COLOR)
  })

  it('stays at the ends for genes outside the color range', () => {
    expect(speedColor(0.2)).toBe(SLOW_COLOR)
    expect(speedColor(5.0)).toBe(FAST_COLOR)
  })

  it('is halfway at the middle of the range', () => {
    expect(speedColor(1.75)).toBe(mixColors(SLOW_COLOR, FAST_COLOR, 0.5))
  })
})

describe('berryColor', () => {
  it('gives the same berry the same color every time', () => {
    expect(berryColor(412.37, 98.1)).toBe(berryColor(412.37, 98.1))
  })

  it('uses both colors in roughly equal amounts', () => {
    let blueCount = 0
    const total = 2000
    for (let index = 0; index < total; index++) {
      const x = (index * 37.13) % 1000
      const y = (index * 91.71) % 600
      if (berryColor(x, y) === BERRY_COLORS[0]) blueCount++
    }
    expect(blueCount / total).toBeGreaterThan(0.4)
    expect(blueCount / total).toBeLessThan(0.6)
  })
})

describe('toCssColor', () => {
  it('writes six hex digits, keeping leading zeros', () => {
    expect(toCssColor(0xecd9b4)).toBe('#ecd9b4')
    expect(toCssColor(0x0000ff)).toBe('#0000ff')
  })
})