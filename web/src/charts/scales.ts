import { scaleLinear } from 'd3-scale'

/**
 * A y range for trait averages that always includes the starting value of 1.0,
 * with a little room above and below, rounded to readable tick values.
 */
export function traitDomain(seriesValues: number[][], tickCount: number): [number, number] {
  const values = seriesValues.flat().filter(Number.isFinite)
  const low = Math.min(1, ...values)
  const high = Math.max(1, ...values)
  const padding = Math.max(0.1, (high - low) * 0.1)
  const [niceLow, niceHigh] = scaleLinear()
    .domain([low - padding, high + padding])
    .nice(tickCount)
    .domain()
  return [Math.max(0, niceLow), niceHigh]
}

/** True when no two labels at these vertical positions would be closer than `minGap` pixels. */
export function labelsFit(positions: number[], minGap: number): boolean {
  const sorted = [...positions].sort((first, second) => first - second)
  for (let index = 1; index < sorted.length; index++) {
    if (sorted[index] - sorted[index - 1] < minGap) return false
  }
  return true
}
