import { describe, expect, it } from 'vitest'
import { nearestIndex, parseHistory, timeTicks } from './history'

describe('parseHistory', () => {
  it('splits each row into its six measures', () => {
    const data = Float64Array.from([0, 40, 80, 1, 1, 1, 1, 42, 75, 0.9, 1.1, 1.05])
    expect(parseHistory(data, 6)).toEqual({
      time: [0, 1],
      population: [40, 42],
      food: [80, 75],
      averageSize: [1, 0.9],
      averageSpeed: [1, 1.1],
      averageSense: [1, 1.05],
    })
  })

  it('ignores an incomplete last row', () => {
    const data = Float64Array.from([0, 40, 80, 1, 1, 1, 1, 42])
    expect(parseHistory(data, 6).time).toEqual([0])
  })

  it('returns empty series for no data', () => {
    expect(parseHistory(new Float64Array(0), 6).time).toEqual([])
  })
})

describe('nearestIndex', () => {
  const times = [0, 1, 2, 4, 8]

  it('finds an exact match', () => {
    expect(nearestIndex(times, 4)).toBe(3)
  })

  it('picks the closer neighbour between two samples', () => {
    expect(nearestIndex(times, 2.9)).toBe(2)
    expect(nearestIndex(times, 3.1)).toBe(3)
  })

  it('clamps to the first and last samples', () => {
    expect(nearestIndex(times, -5)).toBe(0)
    expect(nearestIndex(times, 50)).toBe(4)
  })

  it('returns -1 for no samples', () => {
    expect(nearestIndex([], 3)).toBe(-1)
  })
})

describe('timeTicks', () => {
  it('uses two-minute steps for an eight-minute run', () => {
    expect(timeTicks(486)).toEqual([0, 120, 240, 360, 480])
  })

  it('uses short steps early in a run', () => {
    expect(timeTicks(45)).toEqual([0, 15, 30, 45])
  })

  it('never gives more than the requested number of intervals', () => {
    for (const end of [10, 59, 61, 299, 1000, 3601, 20000]) {
      expect(timeTicks(end).length - 1).toBeLessThanOrEqual(5)
      expect(timeTicks(end, 3).length - 1).toBeLessThanOrEqual(3)
    }
  })
})
