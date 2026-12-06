/** The engine's history split into one array per measure, oldest sample first. */
export interface HistorySeries {
  time: number[]
  population: number[]
  food: number[]
  averageSize: number[]
  averageSpeed: number[]
  averageSense: number[]
}

/** Reads the engine's flat history: time, population, food, average size, speed, sense. */
export function parseHistory(data: ArrayLike<number>, stride: number): HistorySeries {
  const history: HistorySeries = {
    time: [],
    population: [],
    food: [],
    averageSize: [],
    averageSpeed: [],
    averageSense: [],
  }
  for (let row = 0; row + stride <= data.length; row += stride) {
    history.time.push(data[row])
    history.population.push(data[row + 1])
    history.food.push(data[row + 2])
    history.averageSize.push(data[row + 3])
    history.averageSpeed.push(data[row + 4])
    history.averageSense.push(data[row + 5])
  }
  return history
}

/** Index of the sample closest to `target` in a sorted list of times, or -1 when empty. */
export function nearestIndex(times: number[], target: number): number {
  if (times.length === 0) return -1
  let low = 0
  let high = times.length - 1
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (times[middle] < target) low = middle + 1
    else high = middle
  }
  if (low > 0 && target - times[low - 1] < times[low] - target) return low - 1
  return low
}

const TICK_STEPS_SECONDS = [15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400]

/** Evenly spaced time ticks from 0, at a step that gives at most `maxIntervals` intervals. */
export function timeTicks(endSeconds: number, maxIntervals = 5): number[] {
  const step =
    TICK_STEPS_SECONDS.find((candidate) => endSeconds / candidate <= maxIntervals) ??
    TICK_STEPS_SECONDS[TICK_STEPS_SECONDS.length - 1]
  const ticks: number[] = []
  for (let tick = 0; tick <= endSeconds + 1e-9; tick += step) {
    ticks.push(tick)
  }
  return ticks
}
