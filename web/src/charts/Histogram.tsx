import { scaleLinear } from 'd3-scale'
import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { formatCount } from '../format'
import {
  SPREAD_BIN_COUNT,
  SPREAD_MAX,
  SPREAD_MIN,
  binStart,
  formatBinRange,
  fullestBin,
} from './spread'
import { useElementSize } from './useElementSize'
import './charts.css'

interface HistogramProps {
  name: string
  counts: number[]
  color: string
  /** Shared by every histogram in a group, so their bar heights can be compared. */
  countMax: number
  showAxis: boolean
}

const PLOT_HEIGHT = 48
const AXIS_HEIGHT = 20
const BAR_GAP = 2
const MAX_BAR_WIDTH = 24
const BAR_CORNER = 4
const STARTING_VALUE = 1

const AXIS_LABELS = [
  { value: 0, text: '0', anchor: 'start' },
  { value: 1, text: '1 start', anchor: 'middle' },
  { value: 2, text: '2', anchor: 'middle' },
  { value: 3, text: '3+', anchor: 'end' },
] as const

/** A bar that is rounded at the top and square where it meets the baseline. */
function barPath(left: number, top: number, width: number, bottom: number): string {
  const corner = Math.min(BAR_CORNER, width / 2, bottom - top)
  return [
    `M${left},${bottom}`,
    `V${top + corner}`,
    `Q${left},${top} ${left + corner},${top}`,
    `H${left + width - corner}`,
    `Q${left + width},${top} ${left + width},${top + corner}`,
    `V${bottom}`,
    'Z',
  ].join('')
}

/** How many creatures have each value of one gene, with a tooltip per bar. */
function Histogram({ name, counts, color, countMax, showAxis }: HistogramProps) {
  const { ref, width } = useElementSize<HTMLDivElement>()
  const [hoverBin, setHoverBin] = useState<number | null>(null)

  const height = PLOT_HEIGHT + (showAxis ? AXIS_HEIGHT : 0)
  const x = scaleLinear().domain([SPREAD_MIN, SPREAD_MAX]).range([0, width])
  const y = scaleLinear().domain([0, countMax]).range([PLOT_HEIGHT, 4])
  const binWidth = width / SPREAD_BIN_COUNT
  const barWidth = Math.max(1, Math.min(MAX_BAR_WIDTH, binWidth - BAR_GAP))

  const fullest = fullestBin(counts)
  const total = counts.reduce((sum, count) => sum + count, 0)
  const ariaLabel =
    fullest === -1
      ? `${name} spread. No creatures alive.`
      : `${name} spread. The most common ${name.toLowerCase()} is ${formatBinRange(fullest)}. ` +
        'Use arrow keys to read each range.'

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const bin = Math.floor((event.clientX - bounds.left) / binWidth)
    setHoverBin(Math.min(SPREAD_BIN_COUNT - 1, Math.max(0, bin)))
  }

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const current = hoverBin ?? Math.max(0, fullest)
    const moves: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: SPREAD_BIN_COUNT - 1,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    setHoverBin(Math.min(SPREAD_BIN_COUNT - 1, Math.max(0, moves[event.key])))
  }

  const hoverCenter = hoverBin === null ? 0 : x(binStart(hoverBin)) + binWidth / 2

  return (
    <div className="histogram" ref={ref} style={{ height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={ariaLabel}
          tabIndex={0}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverBin(null)}
          onFocus={() => setHoverBin(Math.max(0, fullest))}
          onBlur={() => setHoverBin(null)}
          onKeyDown={handleKeyDown}
        >
          {hoverBin !== null && (
            <rect
              className="chart-hover-column"
              x={x(binStart(hoverBin))}
              y={0}
              width={binWidth}
              height={PLOT_HEIGHT}
            />
          )}
          <line
            className="chart-reference"
            x1={x(STARTING_VALUE)}
            x2={x(STARTING_VALUE)}
            y1={0}
            y2={PLOT_HEIGHT}
          />
          {counts.map((count, index) =>
            count > 0 ? (
              <path
                key={index}
                d={barPath(
                  x(binStart(index)) + (binWidth - barWidth) / 2,
                  y(count),
                  barWidth,
                  PLOT_HEIGHT,
                )}
                style={{ fill: color }}
              />
            ) : null,
          )}
          <line className="chart-axis" x1={0} x2={width} y1={PLOT_HEIGHT} y2={PLOT_HEIGHT} />
          {showAxis &&
            AXIS_LABELS.map((label) => (
              <text
                key={label.value}
                className="chart-tick"
                x={x(label.value)}
                y={PLOT_HEIGHT + 15}
                textAnchor={label.anchor}
              >
                {label.text}
              </text>
            ))}
        </svg>
      )}

      {hoverBin !== null && (
        <div
          className={hoverCenter > width / 2 ? 'chart-tooltip chart-tooltip-left' : 'chart-tooltip'}
          style={{ left: hoverCenter, top: 0 }}
        >
          <div className="chart-tooltip-row">
            <i className="chart-key-box" style={{ background: color }} />
            <strong>{formatCount(counts[hoverBin])}</strong>
            <span>of {formatCount(total)} creatures</span>
          </div>
          <div className="chart-tooltip-time">
            {name} {formatBinRange(hoverBin)}
          </div>
        </div>
      )}
    </div>
  )
}

export default Histogram
