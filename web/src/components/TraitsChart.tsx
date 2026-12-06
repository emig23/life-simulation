import ChartKeys from '../charts/ChartKeys'
import type { HistorySeries } from '../charts/history'
import LineChart, { type LineSeries } from '../charts/LineChart'
import { traitDomain } from '../charts/scales'
import { formatGene } from '../format'

const Y_TICK_COUNT = 4

/** The average of each gene over the whole run. */
function TraitsChart({ history }: { history: HistorySeries | null }) {
  if (!history || history.time.length === 0) return null

  const series: LineSeries[] = [
    {
      name: 'Size',
      color: 'var(--series-size)',
      values: history.averageSize,
      formatValue: formatGene,
    },
    {
      name: 'Speed',
      color: 'var(--series-speed)',
      values: history.averageSpeed,
      formatValue: formatGene,
    },
    {
      name: 'Sense',
      color: 'var(--series-sense)',
      values: history.averageSense,
      formatValue: formatGene,
    },
  ]
  const last = history.time.length - 1

  return (
    <div className="chart-stack">
      <ChartKeys
        keys={series.map((item) => ({
          name: item.name,
          color: item.color,
          value: item.formatValue(item.values[last]),
        }))}
      />
      <div className="chart-plot">
        <LineChart
          label="Average traits over time"
          times={history.time}
          series={series}
          yDomain={traitDomain(
            series.map((item) => item.values),
            Y_TICK_COUNT,
          )}
          yTickCount={Y_TICK_COUNT}
          formatTick={(value) => value.toFixed(1)}
          showEndLabels
        />
      </div>
    </div>
  )
}

export default TraitsChart
