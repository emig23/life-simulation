import { useEffect, useRef, type RefObject } from 'react'
import { HabitatRenderer } from '../habitat/HabitatRenderer'

interface HabitatCanvasProps {
  rendererRef: RefObject<HabitatRenderer | null>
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

  return <div ref={containerRef} className="habitat" aria-label="Habitat" />
}

export default HabitatCanvas