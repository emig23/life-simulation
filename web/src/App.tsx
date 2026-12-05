import './App.css'
import TopBar from './components/TopBar'
import { useSimulation } from './useSimulation'

const DEFAULT_SEED = 48213

function App() {
  const { stats, isRunning, toggleRunning, reset } = useSimulation(DEFAULT_SEED)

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
          <div className="habitat" aria-label="Habitat" />
        </div>
      </main>
    </div>
  )
}

export default App