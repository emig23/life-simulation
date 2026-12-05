import { describe, expect, it } from 'vitest'
import { findCreatureAt, findCreatureRow } from './selection'

const STRIDE = 8

// id, x, y, heading, radius, sense radius, size gene, speed gene
function creatures(...rows: number[][]): Float64Array {
  return Float64Array.from(rows.flat())
}

const big = [3, 100, 100, 0, 12, 60, 2, 1]
const small = [7, 300, 200, 0, 3, 60, 0.5, 1]
const neighbour = [9, 110, 100, 0, 12, 60, 2, 1]

describe('findCreatureAt', () => {
  it('finds the creature under the point', () => {
    expect(findCreatureAt(creatures(big, small), STRIDE, 105, 104)).toBe(3)
  })

  it('returns null when the point is on empty grass', () => {
    expect(findCreatureAt(creatures(big, small), STRIDE, 500, 500)).toBeNull()
  })

  it('makes small creatures easier to hit than their body size', () => {
    expect(findCreatureAt(creatures(small), STRIDE, 306, 200)).toBe(7)
    expect(findCreatureAt(creatures(small), STRIDE, 309, 200)).toBeNull()
  })

  it('picks the closest creature when two overlap', () => {
    expect(findCreatureAt(creatures(big, neighbour), STRIDE, 108, 100)).toBe(9)
    expect(findCreatureAt(creatures(big, neighbour), STRIDE, 102, 100)).toBe(3)
  })

  it('returns null for an empty world', () => {
    expect(findCreatureAt(new Float64Array(0), STRIDE, 0, 0)).toBeNull()
  })
})

describe('findCreatureRow', () => {
  it('returns the start of the matching row', () => {
    expect(findCreatureRow(creatures(big, small), STRIDE, 7)).toBe(8)
  })

  it('returns -1 when the creature is gone', () => {
    expect(findCreatureRow(creatures(big, small), STRIDE, 42)).toBe(-1)
  })
})