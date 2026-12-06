/** Histograms cover gene values from 0 to 3. Anything higher is counted in the last bin. */
export const SPREAD_MIN = 0
export const SPREAD_MAX = 3
export const SPREAD_BIN_COUNT = 30

/** Creatures per bin for each gene, all using the same bins. */
export interface GeneSpread {
  size: number[]
  speed: number[]
  sense: number[]
}

export function binStart(index: number): number {
  return SPREAD_MIN + (index * (SPREAD_MAX - SPREAD_MIN)) / SPREAD_BIN_COUNT
}

/** The gene values a bin covers, for example "0.90 to 1.00", or "2.90 and up" for the last bin. */
export function formatBinRange(index: number): string {
  const start = binStart(index).toFixed(2)
  if (index === SPREAD_BIN_COUNT - 1) return `${start} and up`
  return `${start} to ${binStart(index + 1).toFixed(2)}`
}

/** Index of the bin with the most creatures, or -1 when every bin is empty. */
export function fullestBin(counts: number[]): number {
  let fullest = -1
  for (let index = 0; index < counts.length; index++) {
    if (counts[index] > 0 && (fullest === -1 || counts[index] > counts[fullest])) {
      fullest = index
    }
  }
  return fullest
}
