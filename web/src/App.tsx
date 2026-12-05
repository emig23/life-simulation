import { useCallback, useRef } from 'react'
import './App.css'
import HabitatCanvas from './components/HabitatCanvas'
import TopBar from './components/TopBar'
import type { HabitatRenderer } from './habitat/HabitatRenderer'
import { useSimulation } from './useSimulation'
import type { Simulation } from './wasm/engine'

const DEFAULT_SEED = 48213

function App() {
  const rendererRef = useRef<HabitatRenderer | null>(null)
  const drawFrame = useCallback((simulation: Simulation) => {
    rendererRef.current?.draw(simulation)
  }, [])
  const { stats, isRunning, toggleRunning, reset } = useSimulation(DEFAULT_SEED, drawFrame)

  return (
    <div className="app">
      <TopBar
        seed={DEFAULT_SEED}
        stats={stats}
        isRunning={isRunning}
        onToggleRunning={toggleRunning}
        onReset={reset}
      />
      <main className="stage">
        <div className="habitat-frame">
          <HabitatCanvas rendererRef={rendererRef} />
        </div>
      </main>
    </div>
  )
}

export default App