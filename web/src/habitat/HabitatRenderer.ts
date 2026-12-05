import { Application, Container, Graphics, Sprite, Texture } from 'pixi.js'
import { creatureStride, type Simulation } from '../wasm/engine'
import { FIELD_COLOR, SELECTION_COLOR, berryColor, speedColor } from './colors'
import { createGrassCanvas } from './grassTexture'
import { CREATURE_FIELDS, findCreatureAt, findCreatureRow } from './selection'

// Selection marks are sized in screen pixels, so they stay crisp at any zoom.
const OUTLINE_GAP_PX = 3
const OUTLINE_WIDTH_PX = 1.5
const SENSE_RING_WIDTH_PX = 1
const SENSE_RING_DASH_PX = 4

/** Draws the habitat with PixiJS. It holds no simulation state and redraws from the engine each frame. */
export class HabitatRenderer {
  private app: Application
  private world = new Container()
  private food = new Graphics()
  private creatures = new Graphics()
  private selection = new Graphics()
  private grass: Sprite | null = null
  private selectedId: number | null = null
  private lastCreatureData: Float64Array = new Float64Array(0)

  private constructor(app: Application) {
    this.app = app
    this.world.addChild(this.food, this.creatures, this.selection)
    app.stage.addChild(this.world)
  }

  static async create(container: HTMLElement): Promise<HabitatRenderer> {
    const app = new Application()
    await app.init({
      resizeTo: container,
      autoStart: false,
      antialias: true,
      autoDensity: true,
      resolution: window.devicePixelRatio,
      background: FIELD_COLOR,
    })
    container.appendChild(app.canvas)
    return new HabitatRenderer(app)
  }

  draw(simulation: Simulation) {
    if (!this.grass) {
      this.grass = createGrassSprite(simulation.width, simulation.height)
      this.world.addChildAt(this.grass, 0)
    }
    this.world.scale.set(this.app.screen.width / simulation.width)
    this.lastCreatureData = simulation.creatureData()

    this.drawFood(simulation.foodData(), simulation.foodRadius)
    this.drawCreatures(this.lastCreatureData)
    this.drawSelection(this.lastCreatureData)
    this.app.render()
  }

  /** Selects the creature at a point on the canvas, or clears the selection on empty grass. */
  selectAt(canvasX: number, canvasY: number) {
    this.selectedId = this.creatureIdAt(canvasX, canvasY)
  }

  isCreatureAt(canvasX: number, canvasY: number): boolean {
    return this.creatureIdAt(canvasX, canvasY) !== null
  }

  clearSelection() {
    this.selectedId = null
  }

  destroy() {
    this.app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true })
  }

  private creatureIdAt(canvasX: number, canvasY: number): number | null {
    const scale = this.world.scale.x
    return findCreatureAt(this.lastCreatureData, creatureStride(), canvasX / scale, canvasY / scale)
  }

  private drawFood(foodData: Float64Array, radius: number) {
    this.food.clear()
    for (let index = 0; index < foodData.length; index += 2) {
      const x = foodData[index]
      const y = foodData[index + 1]
      this.food
        .circle(x, y, radius)
        .fill(berryColor(x, y))
        .stroke({ width: 0.6, color: 0x000000, alpha: 0.25 })
    }
  }

  private drawCreatures(creatureData: Float64Array) {
    const stride = creatureStride()
    this.creatures.clear()
    for (let row = 0; row < creatureData.length; row += stride) {
      const x = creatureData[row + CREATURE_FIELDS.x]
      const y = creatureData[row + CREATURE_FIELDS.y]
      const heading = creatureData[row + CREATURE_FIELDS.heading]
      const radius = creatureData[row + CREATURE_FIELDS.radius]
      const speedGene = creatureData[row + CREATURE_FIELDS.speedGene]

      this.creatures
        .ellipse(x + 1, y + 1.5, radius, radius * 0.9)
        .fill({ color: 0x000000, alpha: 0.18 })
      this.creatures
        .circle(x, y, radius)
        .fill(speedColor(speedGene))
        .stroke({ width: 1, color: 0x000000, alpha: 0.35 })

      const eyeX = x + Math.cos(heading) * radius * 0.5
      const eyeY = y + Math.sin(heading) * radius * 0.5
      const pupilOffset = radius * 0.12
      this.creatures.circle(eyeX, eyeY, radius * 0.34).fill(0xfbfaf7)
      this.creatures
        .circle(
          eyeX + Math.cos(heading) * pupilOffset,
          eyeY + Math.sin(heading) * pupilOffset,
          radius * 0.17,
        )
        .fill(0x141415)
    }
  }

  private drawSelection(creatureData: Float64Array) {
    this.selection.clear()
    if (this.selectedId === null) return

    const row = findCreatureRow(creatureData, creatureStride(), this.selectedId)
    if (row === -1) {
      // The selected creature died.
      this.selectedId = null
      return
    }

    const x = creatureData[row + CREATURE_FIELDS.x]
    const y = creatureData[row + CREATURE_FIELDS.y]
    const radius = creatureData[row + CREATURE_FIELDS.radius]
    const senseRadius = creatureData[row + CREATURE_FIELDS.senseRadius]
    const pixel = 1 / this.world.scale.x

    drawDashedCircle(this.selection, x, y, senseRadius, SENSE_RING_DASH_PX * pixel)
    this.selection.stroke({ width: SENSE_RING_WIDTH_PX * pixel, color: SELECTION_COLOR, alpha: 0.7 })
    this.selection
      .circle(x, y, radius + OUTLINE_GAP_PX * pixel)
      .stroke({ width: OUTLINE_WIDTH_PX * pixel, color: SELECTION_COLOR })
  }
}

function createGrassSprite(worldWidth: number, worldHeight: number): Sprite {
  const sprite = new Sprite(Texture.from(createGrassCanvas(worldWidth, worldHeight)))
  sprite.width = worldWidth
  sprite.height = worldHeight
  return sprite
}

/** PixiJS has no dashed lines, so the ring is drawn as many short arcs. */
function drawDashedCircle(graphics: Graphics, x: number, y: number, radius: number, dash: number) {
  const dashCount = Math.max(8, Math.floor((2 * Math.PI * radius) / (dash * 2)))
  const step = (2 * Math.PI) / dashCount
  for (let index = 0; index < dashCount; index++) {
    const start = index * step
    graphics.moveTo(x + Math.cos(start) * radius, y + Math.sin(start) * radius)
    graphics.arc(x, y, radius, start, start + step / 2)
  }
}