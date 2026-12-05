// Positions of each value inside one creature's row of creatureData.
export const CREATURE_FIELDS = {
  id: 0,
  x: 1,
  y: 2,
  heading: 3,
  radius: 4,
  senseRadius: 5,
  sizeGene: 6,
  speedGene: 7,
} as const

/** Small creatures are hard to click, so every creature counts as at least this big. */
const MIN_HIT_RADIUS = 8

/** Returns the id of the creature under a world position, or null. Picks the closest if several overlap. */
export function findCreatureAt(
  creatureData: Float64Array,
  stride: number,
  worldX: number,
  worldY: number,
): number | null {
  let closestId: number | null = null
  let closestDistance = Infinity

  for (let row = 0; row < creatureData.length; row += stride) {
    const distance = Math.hypot(
      creatureData[row + CREATURE_FIELDS.x] - worldX,
      creatureData[row + CREATURE_FIELDS.y] - worldY,
    )
    const hitRadius = Math.max(creatureData[row + CREATURE_FIELDS.radius], MIN_HIT_RADIUS)
    if (distance <= hitRadius && distance < closestDistance) {
      closestId = creatureData[row + CREATURE_FIELDS.id]
      closestDistance = distance
    }
  }

  return closestId
}

/** Returns where a creature's row starts in creatureData, or -1 if it is gone. */
export function findCreatureRow(creatureData: Float64Array, stride: number, id: number): number {
  for (let row = 0; row < creatureData.length; row += stride) {
    if (creatureData[row + CREATURE_FIELDS.id] === id) return row
  }
  return -1
}