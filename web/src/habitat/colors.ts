export const FIELD_COLOR = 0x3a6332
export const BLADE_COLORS = ['#2f5329', '#477a3d']

export const SLOW_COLOR = 0xecd9b4
export const FAST_COLOR = 0xd9572b
const SLOWEST_SPEED_GENE = 0.5
const FASTEST_SPEED_GENE = 2.0

export const BERRY_COLORS = [0xa8bcff, 0xc9344f]
export const SELECTION_COLOR = 0xededed

export function toCssColor(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`
}

export function mixColors(from: number, to: number, amount: number): number {
  const mixChannel = (shift: number) => {
    const start = (from >> shift) & 0xff
    const end = (to >> shift) & 0xff
    return Math.round(start + (end - start) * amount) << shift
  }
  return mixChannel(16) | mixChannel(8) | mixChannel(0)
}

/** Sand for slow creatures, ember for fast ones. */
export function speedColor(speedGene: number): number {
  const amount = (speedGene - SLOWEST_SPEED_GENE) / (FASTEST_SPEED_GENE - SLOWEST_SPEED_GENE)
  return mixColors(SLOW_COLOR, FAST_COLOR, Math.min(1, Math.max(0, amount)))
}

/** Picks a berry color from the berry's position, so each berry keeps its color every frame. */
export function berryColor(x: number, y: number): number {
  let hash = Math.imul(Math.floor(x * 16), 73856093) ^ Math.imul(Math.floor(y * 16), 19349663)
  // Mix the bits so nearby positions do not share a color pattern.
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  return BERRY_COLORS[(hash >>> 0) % BERRY_COLORS.length]
}