import { useState } from 'react'
import { number } from './format'

type Slice = { value: string; label: string; total: number }

const RADIUS = 40
const LENGTH = 2 * Math.PI * RADIUS

/** Part of a whole; every slice is also named and counted in the legend below. */
export function Donut({ slices, unit }: { slices: Slice[]; unit: string }) {
  const [active, setActive] = useState<string | null>(null)
  const sum = slices.reduce((total, s) => total + s.total, 0)
  const shown = slices.filter((s) => s.total > 0)
  const focus = slices.find((s) => s.value === active)

  const arcs = shown.map((s, i) => ({
    ...s,
    start: shown.slice(0, i).reduce((total, p) => total + p.total, 0) / (sum || 1),
    share: s.total / (sum || 1),
  }))

  return (
    <>
      <svg className="donut" viewBox="0 0 100 100" role="img" aria-label={slices.map((s) => `${s.label}: ${s.total}`).join(', ')}>
        {arcs.map((a) => (
          <circle
            key={a.value}
            className={`slice slice-${a.value}`}
            cx="50"
            cy="50"
            r={RADIUS}
            // A one-unit gap in the surface colour separates neighbours.
            strokeDasharray={`${Math.max(0, a.share * LENGTH - (arcs.length > 1 ? 1 : 0))} ${LENGTH}`}
            strokeDashoffset={-a.start * LENGTH}
            transform="rotate(-90 50 50)"
            onMouseEnter={() => setActive(a.value)}
            onMouseLeave={() => setActive(null)}
          />
        ))}
        <text className="donut-value" x="50" y="49">
          {number(focus ? focus.total : sum)}
        </text>
        <text className="donut-label" x="50" y="60">
          {focus ? focus.label : unit}
        </text>
      </svg>
      <ul className="legend">
        {slices.map((s) => (
          <li key={s.value} onMouseEnter={() => setActive(s.value)} onMouseLeave={() => setActive(null)}>
            <span className={`key key-${s.value}`} />
            <span>
              <strong>{s.label}</strong>
              <span className="small muted">
                {number(s.total)} · {sum ? Math.round((s.total / sum) * 100) : 0}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
