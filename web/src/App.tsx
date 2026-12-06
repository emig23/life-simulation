import { useCallback, useEffect, useRef } from 'react'
import './App.css'
import ChartCard from './components/ChartCard'
import HabitatCanvas from './components/HabitatCanvas'
import Legend from './components/Legend'
import PopulationChart from './components/PopulationChart'
import TopBar from './components/TopBar'
import TraitSpread from './components/TraitSpread'
import TraitsChart from './components/TraitsChart'
import type { HabitatRenderer } from './habitat/HabitatRenderer'
import { useSimulation } from './useSimulation'
import type { Simulation } from './wasm/engine'

const DEFAULT_SEED = 48213

function App() {
  const rendererRef = useRef<HabitatRenderer | null>(null)
  const drawFrame = useCallback((simulation: Simulation) => {
    rendererRef.current?.draw(simulation)
  }, [])
  const { stats, chartData, isRunning, toggleRunning, reset } = useSimulation(
    DEFAULT_SEED,
    drawFrame,
  )
  const history = chartData?.history ?? null

  // A new world reuses creature ids, so the old selection would point at a different creature.
  const handleReset = useCallback(() => {
    rendererRef.current?.clearSelection()
    reset()
  }, [reset])

  useEffect(() => {
    const clearSelectionOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') rendererRef.current?.clearSelection()
    }
    window.addEventListener('keydown', clearSelectionOnEscape)
    return () => window.removeEventListener('keydown', clearSelectionOnEscape)
  }, [])

  return (
    <div className="app">
      <TopBar
        seed={DEFAULT_SEED}
        stats={stats}
        isRunning={isRunning}
        onToggleRunning={toggleRunning}
        onReset={handleReset}
      />
      <main className="stage">
        <div className="stage-main">
          <HabitatCanvas rendererRef={rendererRef} />
          <Legend />
          <ChartCard
            title="Population"
            subtitle="creatures and berries over time"
            className="population-card"
          >
            <PopulationChart history={history} />
          </ChartCard>
        </div>
        <aside className="side-panel" aria-label="Charts">
          <ChartCard
            title="Traits over time"
            subtitle="population average"
            className="chart-card-grow"
          >
            <TraitsChart history={history} />
          </ChartCard>
          <ChartCard title="Trait spread now" subtitle="creatures per gene value">
            <TraitSpread spread={chartData?.spread ?? null} history={history} />
          </ChartCard>
        </aside>
      </main>
    </div>
  )
}

export default App
