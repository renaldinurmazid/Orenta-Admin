import { useState } from 'react'
import { axisTop } from './chart'
import { compact, formatMonth } from './format'

type Props = {
  data: { month: string; value: number }[]
  format: (value: number) => string
}

/** One series at a time, named by the control that selects it, so there is no legend. */
export function ColumnChart({ data, format }: Props) {
  const [active, setActive] = useState<number | null>(null)
  const top = axisTop(Math.max(...data.map((d) => d.value)))
  const last = data.length - 1

  return (
    <div className="plot">
      <div className="ticks" aria-hidden="true">
        {[top, top / 2, 0].map((tick) => (
          <span key={tick}>{compact(tick)}</span>
        ))}
      </div>
      <div className="columns" onMouseLeave={() => setActive(null)}>
        {data.map((d, i) => (
          <button
            type="button"
            key={d.month}
            className="column"
            aria-label={`${formatMonth(d.month)}: ${format(d.value)}`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(i)}
          >
            <span className="bar" style={{ height: `${(d.value / top) * 100}%` }}>
              {i === last && active === null && <span className="cap">{compact(d.value)}</span>}
            </span>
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
          // With a year of data every other label is enough; the latest month is always named.
          <span key={d.month}>{data.length <= 6 || (last - i) % 2 === 0 ? formatMonth(d.month) : ''}</span>
        ))}
      </div>
    </div>
  )
}
