import { scaleLinear } from 'd3-scale'
import ChartKeys from '../charts/ChartKeys'
import type { HistorySeries } from '../charts/history'
import LineChart, { type LineSeries } from '../charts/LineChart'
import { formatCount } from '../format'

const SMALLEST_Y_MAX = 10
const Y_TICK_COUNT = 2

/** Creatures and berries over the whole run. */
function PopulationChart({ history }: { history: HistorySeries | null }) {
  if (!history || history.time.length === 0) return null

  const series: LineSeries[] = [
    {
      name: 'Creatures',
      color: 'var(--series-creatures)',
      values: history.population,
      formatValue: formatCount,
    },
    {
      name: 'Berries',
      color: 'var(--series-berries)',
      values: history.food,
      formatValue: formatCount,
    },
  ]
  const largest = Math.max(SMALLEST_Y_MAX, ...history.population, ...history.food)
  const yMax = scaleLinear().domain([0, largest]).nice(Y_TICK_COUNT).domain()[1]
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
          label="Population over time"
          times={history.time}
          series={series}
          yDomain={[0, yMax]}
          yTickCount={Y_TICK_COUNT}
          formatTick={formatCount}
          showEndLabels={false}
        />
      </div>
    </div>
  )
}

export default PopulationChart
