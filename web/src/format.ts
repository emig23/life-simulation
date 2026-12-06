/** Formats seconds as m:ss, or h:mm:ss after an hour. */
export function formatElapsed(totalSeconds: number): string {
  const wholeSeconds = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(wholeSeconds / 3600)
  const minutes = Math.floor((wholeSeconds % 3600) / 60)
  const seconds = wholeSeconds % 60
  const paddedSeconds = String(seconds).padStart(2, '0')

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${paddedSeconds}`
  }
  return `${minutes}:${paddedSeconds}`
}

const integerFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export function formatCount(value: number): string {
  return integerFormat.format(value)
}

/** Gene values with two decimals, or a dash when there is no value (no creatures alive). */
export function formatGene(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : '-'
}
