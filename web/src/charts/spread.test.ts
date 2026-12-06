import { describe, expect, it } from 'vitest'
import { SPREAD_BIN_COUNT, binStart, formatBinRange, fullestBin } from './spread'

describe('binStart', () => {
  it('splits 0 to 3 into equal bins', () => {
    expect(binStart(0)).toBe(0)
    expect(binStart(10)).toBe(1)
    expect(binStart(SPREAD_BIN_COUNT)).toBe(3)
  })
})

describe('formatBinRange', () => {
  it('shows where a bin starts and ends', () => {
    expect(formatBinRange(9)).toBe('0.90 to 1.00')
  })

  it('shows the last bin as open-ended, since it also counts higher values', () => {
    expect(formatBinRange(SPREAD_BIN_COUNT - 1)).toBe('2.90 and up')
  })
})

describe('fullestBin', () => {
  it('finds the bin with the most creatures', () => {
    expect(fullestBin([0, 2, 9, 4])).toBe(2)
  })

  it('keeps the first of two equally full bins', () => {
    expect(fullestBin([0, 5, 5])).toBe(1)
  })

  it('returns -1 when every bin is empty', () => {
    expect(fullestBin([0, 0, 0])).toBe(-1)
  })
})
