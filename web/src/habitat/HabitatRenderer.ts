import { Application, Container, Graphics, Sprite, Texture } from 'pixi.js'
import { creatureStride, type Simulation } from '../wasm/engine'
import { FIELD_COLOR, berryColor, speedColor } from './colors'
import { createGrassCanvas } from './grassTexture'

// Positions of each value inside one creature's row of creatureData.
const X = 1
const Y = 2
const HEADING = 3
const RADIUS = 4
const SPEED_GENE = 7

/** Draws the habitat with PixiJS. It holds no simulation state and redraws from the engine each frame. */
export class HabitatRenderer {
  private app: Application
  private world = new Container()
  private food = new Graphics()
  private creatures = new Graphics()
  private grass: Sprite | null = null

  private constructor(app: Application) {
    this.app = app
    this.world.addChild(this.food, this.creatures)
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
    this.drawFood(simulation.foodData(), simulation.foodRadius)
    this.drawCreatures(simulation.creatureData())
    this.app.render()
  }

  destroy() {
    this.app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true })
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
      const x = creatureData[row + X]
      const y = creatureData[row + Y]
      const heading = creatureData[row + HEADING]
      const radius = creatureData[row + RADIUS]
      const speedGene = creatureData[row + SPEED_GENE]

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
}

function createGrassSprite(worldWidth: number, worldHeight: number): Sprite {
  const sprite = new Sprite(Texture.from(createGrassCanvas(worldWidth, worldHeight)))
  sprite.width = worldWidth
  sprite.height = worldHeight
  return sprite
}