import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { HabitatRenderer } from '../habitat/HabitatRenderer'

interface HabitatCanvasProps {
  rendererRef: RefObject<HabitatRenderer | null>
}

function pointerPosition(event: PointerEvent<HTMLDivElement>) {
  const bounds = event.currentTarget.getBoundingClientRect()
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
}

/** Hosts the PixiJS canvas and hands the renderer to the parent once it is ready. */
function HabitatCanvas({ rendererRef }: HabitatCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let cancelled = false
    let renderer: HabitatRenderer | null = null

    HabitatRenderer.create(container).then((created) => {
      // React may unmount before PixiJS finishes starting, so clean up late arrivals.
      if (cancelled) {
        created.destroy()
        return
      }
      renderer = created
      rendererRef.current = created
    })

    return () => {
      cancelled = true
      rendererRef.current = null
      renderer?.destroy()
    }
  }, [rendererRef])

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const { x, y } = pointerPosition(event)
    rendererRef.current?.selectAt(x, y)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const { x, y } = pointerPosition(event)
    const overCreature = rendererRef.current?.isCreatureAt(x, y) ?? false
    event.currentTarget.style.cursor = overCreature ? 'pointer' : ''
  }

  return (
    <div
      ref={containerRef}
      className="habitat"
      aria-label="Habitat. Click a creature to show its sense range."
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    />
  )
}

export default HabitatCanvas