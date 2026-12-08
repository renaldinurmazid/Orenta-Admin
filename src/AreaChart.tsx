import { useState } from 'react'
import { axisTop } from './chart'
import { formatMonth } from './format'

type Props = {
  data: { month: string; value: number }[]
  format: (value: number) => string
}

export function AreaChart({ data, format }: Props) {
  const [active, setActive] = useState<number | null>(null)
  const top = axisTop(Math.max(...data.map((d) => d.value)))
  const last = data.length - 1
  // Points sit in the middle of equal slots, which are also the hover targets.
  const x = (i: number) => ((i + 0.5) / data.length) * 100
  const y = (value: number) => 100 - (value / top) * 90

  // Flat tangents at every point: smooth, and never overshooting the data.
  const line = data.reduce((path, d, i) => {
    if (i === 0) return `M ${x(0)} ${y(d.value)}`
    const middle = (x(i - 1) + x(i)) / 2
    return `${path} C ${middle} ${y(data[i - 1].value)}, ${middle} ${y(d.value)}, ${x(i)} ${y(d.value)}`
  }, '')

  return (
    <div className="area-chart">
      <div className="area-plot" onMouseLeave={() => setActive(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="area-fill" d={`${line} L ${x(last)} 100 L ${x(0)} 100 Z`} />
          <path className="area-line" d={line} vectorEffect="non-scaling-stroke" />
        </svg>
        {data.map((d, i) => (
          <button
            type="button"
            key={d.month}
            className="area-slot"
            style={{ left: `${(i / data.length) * 100}%`, width: `${100 / data.length}%` }}
            aria-label={`${formatMonth(d.month)}: ${format(d.value)}`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(i)}
          >
            {(active === i || (active === null && i === last)) && <span className="dot" style={{ top: `${y(d.value)}%` }} />}
            {active === i && (
              <span className={`tooltip ${i === 0 ? 'start' : i === last ? 'end' : ''}`}>
                <strong>{format(d.value)}</strong>
                <span>{formatMonth(d.month)}</span>
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="months" aria-hidden="true">
        {data.map((d, i) => (
          <span key={d.month}>{data.length <= 6 || (last - i) % 2 === 0 ? formatMonth(d.month) : ''}</span>
        ))}
      </div>
    </div>
  )
}
