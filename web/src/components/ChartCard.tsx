import type { ReactNode } from 'react'
import './ChartCard.css'

interface ChartCardProps {
  title: string
  subtitle: string
  className?: string
  children?: ReactNode
}

/** The frame every chart sits in: a title, a short description and the chart below. */
function ChartCard({ title, subtitle, className, children }: ChartCardProps) {
  return (
    <section className={className ? `chart-card ${className}` : 'chart-card'} aria-label={title}>
      <header className="chart-card-header">
        <h2 className="chart-card-title">{title}</h2>
        <span className="chart-card-subtitle">{subtitle}</span>
      </header>
      <div className="chart-card-body">{children}</div>
    </section>
  )
}

export default ChartCard
