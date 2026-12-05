import { useCallback, useEffect, useRef, useState } from 'react'
import { Simulation } from './wasm/engine'

export interface SimulationStats {
  population: number
  foodCount: number
  newestGeneration: number
  elapsedSeconds: number
}

const STATS_REFRESH_MS = 250

function readStats(simulation: Simulation): SimulationStats {
  return {
    population: simulation.population,
    foodCount: simulation.foodCount,
    newestGeneration: simulation.newestGeneration,
    elapsedSeconds: simulation.elapsedSeconds,
  }
}

/** Owns one running Simulation: creates it, advances it every frame and reports stats. */
export function useSimulation(seed: number, onFrame: (simulation: Simulation) => void) {
  const simulationRef = useRef<Simulation | null>(null)
  const onFrameRef = useRef(onFrame)
  const isRunningRef = useRef(true)
  const statsOutdatedRef = useRef(true)
  const [resetCount, setResetCount] = useState(0)
  const [isRunning, setIsRunning] = useState(true)
  const [stats, setStats] = useState<SimulationStats | null>(null)

  useEffect(() => {
    isRunningRef.current = isRunning
  }, [isRunning])

  useEffect(() => {
    onFrameRef.current = onFrame
  }, [onFrame])

  useEffect(() => {
    const simulation = new Simulation(seed)
    simulationRef.current = simulation
    statsOutdatedRef.current = true
    return () => {
      simulationRef.current = null
      simulation.free()
    }
  }, [seed, resetCount])

  // One loop for the page's lifetime. It keeps ticking while paused so a reset still shows.
  useEffect(() => {
    let frameId = 0
    let lastFrameTime = performance.now()
    let lastStatsTime = lastFrameTime

    const tick = (now: number) => {
      const simulation = simulationRef.current
      if (simulation) {
        if (isRunningRef.current) {
          simulation.advance((now - lastFrameTime) / 1000)
        }
        onFrameRef.current(simulation)
        if (statsOutdatedRef.current || now - lastStatsTime >= STATS_REFRESH_MS) {
          setStats(readStats(simulation))
          statsOutdatedRef.current = false
          lastStatsTime = now
        }
      }
      lastFrameTime = now
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [])

  const toggleRunning = useCallback(() => setIsRunning((running) => !running), [])
  const reset = useCallback(() => setResetCount((count) => count + 1), [])

  return { stats, isRunning, toggleRunning, reset }
}