import { BLADE_COLORS, FIELD_COLOR } from './colors'

const PIXELS_PER_WORLD_UNIT = 2
const BLADES_PER_SQUARE_UNIT = 2600 / (1000 * 600)
const GRASS_SEED = 7

/** Draws the grass once onto a canvas. The renderer turns it into a background texture. */
export function createGrassCanvas(worldWidth: number, worldHeight: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = worldWidth * PIXELS_PER_WORLD_UNIT
  canvas.height = worldHeight * PIXELS_PER_WORLD_UNIT
  const context = canvas.getContext('2d')
  if (!context) return canvas

  context.scale(PIXELS_PER_WORLD_UNIT, PIXELS_PER_WORLD_UNIT)
  context.fillStyle = `#${FIELD_COLOR.toString(16).padStart(6, '0')}`
  context.fillRect(0, 0, worldWidth, worldHeight)

  const random = seededRandom(GRASS_SEED)
  const bladeCount = Math.round(worldWidth * worldHeight * BLADES_PER_SQUARE_UNIT)
  context.globalAlpha = 0.55
  context.lineWidth = 0.9
  context.lineCap = 'round'

  for (let index = 0; index < bladeCount; index++) {
    const x = random() * worldWidth
    const y = random() * worldHeight
    const length = 3 + random() * 5
    const lean = (random() - 0.5) * 0.9
    context.strokeStyle = BLADE_COLORS[index % BLADE_COLORS.length]
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x + Math.sin(lean) * length, y - Math.cos(lean) * length)
    context.stroke()
  }

  return canvas
}

function seededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}