import { scaleLinear } from 'd3-scale'
import { line } from 'd3-shape'
import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { formatElapsed } from '../format'
import { nearestIndex, timeTicks } from './history'
import { labelsFit } from './scales'
import { useElementSize } from './useElementSize'
import './charts.css'

/** Listed in display order. The first series is drawn last, so it sits on top. */
export interface LineSeries {
  name: string
  color: string
  values: number[]
  formatValue: (value: number) => string
}

interface LineChartProps {
  label: string
  times: number[]
  series: LineSeries[]
  yDomain: [number, number]
  yTickCount: number
  formatTick: (value: number) => string
  showEndLabels: boolean
}

/** Short runs still get a readable time axis instead of one stretched sample. */
const MIN_VISIBLE_SECONDS = 30
const DOT_RADIUS = 4
const END_LABEL_MIN_GAP = 14

/** Lines over simulated time, with a crosshair and tooltip on hover or keyboard focus. */
function LineChart({
  label,
  times,
  series,
  yDomain,
  yTickCount,
  formatTick,
  showEndLabels,
}: LineChartProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>()
  const [hoverTime, setHoverTime] = useState<number | null>(null)

  const margin = { top: 8, right: showEndLabels ? 44 : 12, bottom: 24, left: 36 }
  const lastIndex = times.length - 1
  const endTime = Math.max(times[lastIndex] ?? 0, MIN_VISIBLE_SECONDS)
  const x = scaleLinear()
    .domain([0, endTime])
    .range([margin.left, width - margin.right])
  const y = scaleLinear()
    .domain(yDomain)
    .range([height - margin.bottom, margin.top])

  const indices = times.map((_, index) => index)
  const pathFor = (values: number[]) =>
    line<number>()
      .defined((index) => Number.isFinite(values[index]))
      .x((index) => x(times[index]))
      .y((index) => y(values[index]))(indices) ?? ''

  // When lines end close together, their labels would overlap, so the legend values carry them.
  const endPositions = series
    .map((item) => item.values[lastIndex])
    .filter(Number.isFinite)
    .map((value) => y(value))
  const endLabelsFit = showEndLabels && labelsFit(endPositions, END_LABEL_MIN_GAP)

  const hoverIndex = hoverTime === null ? -1 : nearestIndex(times, hoverTime)
  const summary = series
    .map((item) => `${item.name} ${item.formatValue(item.values[lastIndex])}`)
    .join(', ')

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    setHoverTime(x.invert(event.clientX - bounds.left))
  }

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const current = hoverIndex === -1 ? lastIndex : hoverIndex
    const moves: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: lastIndex,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    const next = Math.min(lastIndex, Math.max(0, moves[event.key]))
    setHoverTime(times[next])
  }

  return (
    <div className="line-chart" ref={ref}>
      {width > 0 && height > 0 && lastIndex >= 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`${label}. Now: ${summary}. Use arrow keys to read earlier values.`}
          tabIndex={0}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverTime(null)}
          onFocus={() => setHoverTime(times[lastIndex])}
          onBlur={() => setHoverTime(null)}
          onKeyDown={handleKeyDown}
        >
          {y.ticks(yTickCount).map((tick) => (
            <g key={`y${tick}`}>
              <line
                className="chart-grid"
                x1={margin.left}
                x2={width - margin.right}
                y1={y(tick)}
                y2={y(tick)}
              />
              <text className="chart-tick" x={margin.left - 8} y={y(tick) + 4} textAnchor="end">
                {formatTick(tick)}
              </text>
            </g>
          ))}
          <line
            className="chart-axis"
            x1={margin.left}
            x2={width - margin.right}
            y1={height - margin.bottom}
            y2={height - margin.bottom}
          />
          {timeTicks(endTime).map((tick) => (
            <text
              key={`x${tick}`}
              className="chart-tick"
              x={x(tick)}
              y={height - 6}
              textAnchor="middle"
            >
              {formatElapsed(tick)}
            </text>
          ))}

          {[...series].reverse().map((item) => (
            <path
              key={item.name}
              className="chart-line"
              d={pathFor(item.values)}
              style={{ stroke: item.color }}
            />
          ))}

          {[...series].reverse().map((item) => {
            const value = item.values[lastIndex]
            if (!Number.isFinite(value)) return null
            return (
              <g key={`end-${item.name}`}>
                <circle
                  className="chart-dot"
                  cx={x(times[lastIndex])}
                  cy={y(value)}
                  r={DOT_RADIUS}
                  style={{ fill: item.color }}
                />
                {endLabelsFit && (
                  <text className="chart-end-label" x={x(times[lastIndex]) + 8} y={y(value) + 4}>
                    {item.formatValue(value)}
                  </text>
                )}
              </g>
            )
          })}

          {hoverIndex !== -1 && (
            <g>
              <line
                className="chart-crosshair"
                x1={x(times[hoverIndex])}
                x2={x(times[hoverIndex])}
                y1={margin.top}
                y2={height - margin.bottom}
              />
              {[...series].reverse().map((item) =>
                Number.isFinite(item.values[hoverIndex]) ? (
                  <circle
                    key={`hover-${item.name}`}
                    className="chart-dot"
                    cx={x(times[hoverIndex])}
                    cy={y(item.values[hoverIndex])}
                    r={DOT_RADIUS}
                    style={{ fill: item.color }}
                  />
                ) : null,
              )}
            </g>
          )}
        </svg>
      )}

      {hoverIndex !== -1 && (
        <div
          className={
            x(times[hoverIndex]) > width / 2 ? 'chart-tooltip chart-tooltip-left' : 'chart-tooltip'
          }
          style={{ left: x(times[hoverIndex]), top: margin.top }}
        >
          <div className="chart-tooltip-time">{formatElapsed(times[hoverIndex])}</div>
          {series.map((item) => (
            <div key={item.name} className="chart-tooltip-row">
              <i className="chart-key-line" style={{ background: item.color }} />
              <strong>{item.formatValue(item.values[hoverIndex])}</strong>
              <span>{item.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default LineChart
