import type { HistorySeries } from '../charts/history'
import Histogram from '../charts/Histogram'
import type { GeneSpread } from '../charts/spread'
import { formatGene } from '../format'

interface TraitSpreadProps {
  spread: GeneSpread | null
  history: HistorySeries | null
}

/** One histogram per gene, stacked, on the same scales. */
function TraitSpread({ spread, history }: TraitSpreadProps) {
  if (!spread || !history || history.time.length === 0) return null

  const last = history.time.length - 1
  const rows = [
    {
      name: 'Size',
      counts: spread.size,
      color: 'var(--series-size)',
      average: history.averageSize[last],
    },
    {
      name: 'Speed',
      counts: spread.speed,
      color: 'var(--series-speed)',
      average: history.averageSpeed[last],
    },
    {
      name: 'Sense',
      counts: spread.sense,
      color: 'var(--series-sense)',
      average: history.averageSense[last],
    },
  ]
  const countMax = Math.max(1, ...spread.size, ...spread.speed, ...spread.sense)

  return (
    <div className="trait-spread">
      {rows.map((row, index) => (
        <div key={row.name} className="trait-spread-row">
          <div className="trait-spread-label">
            <span>{row.name}</span>
            <span className="trait-spread-average">average {formatGene(row.average)}</span>
          </div>
          <Histogram
            name={row.name}
            counts={row.counts}
            color={row.color}
            countMax={countMax}
            showAxis={index === rows.length - 1}
          />
        </div>
      ))}
    </div>
  )
}

export default TraitSpread
