import type { ReactNode } from 'react'
import './Legend.css'
import {
  BERRY_COLORS,
  FAST_COLOR,
  SELECTION_COLOR,
  SLOW_COLOR,
  toCssColor,
} from '../habitat/colors'

const speedScale = `linear-gradient(90deg, ${toCssColor(SLOW_COLOR)}, ${toCssColor(FAST_COLOR)})`

function Legend() {
  return (
    <div className="legend">
      <LegendItem name="Size" note="body radius">
        <svg width="40" height="16" aria-hidden="true">
          <circle cx="10" cy="8" r="4" fill="var(--text-secondary)" />
          <circle cx="29" cy="8" r="7" fill="var(--text-secondary)" />
        </svg>
      </LegendItem>
      <LegendItem name="Speed" note="slow to fast">
        <span className="legend-speed-scale" style={{ background: speedScale }} />
      </LegendItem>
      <LegendItem name="Sense" note="click a creature to see its range">
        <svg width="16" height="16" aria-hidden="true">
          <circle
            cx="8"
            cy="8"
            r="7"
            fill="none"
            stroke={toCssColor(SELECTION_COLOR)}
            strokeOpacity="0.7"
            strokeDasharray="2 2"
          />
        </svg>
      </LegendItem>
      <LegendItem name="Food" note="berries">
        <svg width="24" height="16" aria-hidden="true">
          <circle cx="7" cy="8" r="3.5" fill={toCssColor(BERRY_COLORS[0])} />
          <circle cx="17" cy="8" r="3.5" fill={toCssColor(BERRY_COLORS[1])} />
        </svg>
      </LegendItem>
    </div>
  )
}

function LegendItem({ name, note, children }: { name: string; note: string; children: ReactNode }) {
  return (
    <span className="legend-item">
      <span className="legend-name">{name}</span>
      <span className="legend-swatch">{children}</span>
      <span className="legend-note">{note}</span>
    </span>
  )
}

export default Legend