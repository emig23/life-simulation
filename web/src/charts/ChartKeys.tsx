import './charts.css'

export interface ChartKey {
  name: string
  color: string
  value?: string
}

/** The legend row above a chart: a line in the series color, its name and an optional value. */
function ChartKeys({ keys }: { keys: ChartKey[] }) {
  return (
    <ul className="chart-keys">
      {keys.map((key) => (
        <li key={key.name} className="chart-key">
          <i className="chart-key-line" style={{ background: key.color }} />
          {key.name}
          {key.value !== undefined && <span className="chart-key-value">{key.value}</span>}
        </li>
      ))}
    </ul>
  )
}

export default ChartKeys
