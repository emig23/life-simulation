import { useCallback, useEffect, useRef, useState } from 'react'
import { parseHistory, type HistorySeries } from './charts/history'
import { SPREAD_BIN_COUNT, SPREAD_MAX, SPREAD_MIN, type GeneSpread } from './charts/spread'
import { Gene, Simulation, historyStride } from './wasm/engine'

export interface SimulationStats {
  population: number
  foodCount: number
  newestGeneration: number
  elapsedSeconds: number
}

const STATS_REFRESH_MS = 250
const CHART_REFRESH_MS = 500

function readStats(simulation: Simulation): SimulationStats {
  return {
    population: simulation.population,
    foodCount: simulation.foodCount,
    newestGeneration: simulation.newestGeneration,
    elapsedSeconds: simulation.elapsedSeconds,
  }
}

export interface ChartData {
  history: HistorySeries
  spread: GeneSpread
}

function readChartData(simulation: Simulation): ChartData {
  const histogram = (gene: Gene) =>
    Array.from(simulation.geneHistogram(gene, SPREAD_BIN_COUNT, SPREAD_MIN, SPREAD_MAX))
  return {
    history: parseHistory(simulation.historyData(), historyStride()),
    spread: {
      size: histogram(Gene.Size),
      speed: histogram(Gene.Speed),
      sense: histogram(Gene.Sense),
    },
  }
}

/** Owns one running Simulation: creates it, advances it every frame, reports stats and charts. */
export function useSimulation(seed: number, onFrame: (simulation: Simulation) => void) {
  const simulationRef = useRef<Simulation | null>(null)
  const onFrameRef = useRef(onFrame)
  const isRunningRef = useRef(true)
  const statsOutdatedRef = useRef(true)
  const [resetCount, setResetCount] = useState(0)
  const [isRunning, setIsRunning] = useState(true)
  const [stats, setStats] = useState<SimulationStats | null>(null)
  const [chartData, setChartData] = useState<ChartData | null>(null)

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
    let lastChartTime = lastFrameTime

    const tick = (now: number) => {
      const simulation = simulationRef.current
      if (simulation) {
        if (isRunningRef.current) {
          simulation.advance((now - lastFrameTime) / 1000)
        }
        onFrameRef.current(simulation)
        const outdated = statsOutdatedRef.current
        if (outdated || now - lastStatsTime >= STATS_REFRESH_MS) {
          setStats(readStats(simulation))
          lastStatsTime = now
        }
        if (outdated || now - lastChartTime >= CHART_REFRESH_MS) {
          setChartData(readChartData(simulation))
          lastChartTime = now
        }
        statsOutdatedRef.current = false
      }
      lastFrameTime = now
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [])

  const toggleRunning = useCallback(() => setIsRunning((running) => !running), [])
  const reset = useCallback(() => setResetCount((count) => count + 1), [])

  return { stats, chartData, isRunning, toggleRunning, reset }
}
