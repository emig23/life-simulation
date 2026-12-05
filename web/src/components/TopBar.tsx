import './TopBar.css'
import { formatCount, formatElapsed } from '../format'
import type { SimulationStats } from '../useSimulation'
import { PauseIcon, PlayIcon, ResetIcon } from './icons'

interface TopBarProps {
  seed: number
  stats: SimulationStats | null
  isRunning: boolean
  onToggleRunning: () => void
  onReset: () => void
}

function TopBar({ seed, stats, isRunning, onToggleRunning, onReset }: TopBarProps) {
  return (
    <header className="top-bar">
      <span className="wordmark">Habitat</span>

      <div className="controls">
        <button type="button" className="button button-primary" onClick={onToggleRunning}>
          {isRunning ? <PauseIcon /> : <PlayIcon />}
          {isRunning ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="button" onClick={onReset}>
          <ResetIcon />
          Reset
        </button>
        <span className="seed">
          Seed <span className="figure">{seed}</span>
        </span>
      </div>

      <dl className="stats">
        <Stat label="Population" value={stats ? formatCount(stats.population) : '-'} />
        <Stat label="Food" value={stats ? formatCount(stats.foodCount) : '-'} />
        <Stat
          label="Newest generation"
          value={stats ? formatCount(stats.newestGeneration) : '-'}
        />
        <Stat label="Time" value={stats ? formatElapsed(stats.elapsedSeconds) : '-'} />
      </dl>
    </header>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd className="figure">{value}</dd>
    </div>
  )
}

export default TopBar