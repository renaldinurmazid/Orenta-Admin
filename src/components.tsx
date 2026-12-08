import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronRight, KeyRound, Search as SearchIcon, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Paginated } from './types'

export function Logo() {
  return (
    <span className="logo">
      <span className="logo-mark">
        <KeyRound size={16} strokeWidth={2.5} />
      </span>
      <span className="logo-text">SEWARAPI</span>
    </span>
  )
}

type PageHeaderProps = {
  title: string
  description?: ReactNode
  /** Parent pages between "SewaRapi" and the current title. */
  trail?: { label: string; href: string }[]
  actions?: ReactNode
}

export function PageHeader({ title, description, trail = [], actions }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-title">
        <h1>{title}</h1>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="#/dashboard">SewaRapi</a>
          {trail.map((item) => (
            <span key={item.href}>
              <ChevronRight size={14} />
              <a href={item.href}>{item.label}</a>
            </span>
          ))}
          <span aria-current="page">
            <ChevronRight size={14} />
            {title}
          </span>
        </nav>
      </div>
      {(description || actions) && (
        <div className="page-intro">
          <p className="muted">{description}</p>
          {actions && <div className="actions">{actions}</div>}
        </div>
      )}
    </header>
  )
}

export function Pagination({ page, onChange }: { page: Paginated<unknown>; onChange: (page: number) => void }) {
  const { current_page: current, last_page: last } = page

  if (last <= 1) {
    return null
  }

  // First, last and the neighbours of the current page; gaps become "…".
  const numbers = [...new Set([1, current - 1, current, current + 1, last])].filter((n) => n >= 1 && n <= last)

  return (
    <nav className="pagination" aria-label="Halaman">
      <span className="muted">
        Menampilkan {page.from ?? 0}–{page.to ?? 0} dari {page.total}
      </span>
      <div className="pages">
        <button disabled={current <= 1} onClick={() => onChange(current - 1)}>
          Sebelumnya
        </button>
        {numbers.map((n, i) => (
          <span key={n} className="pages">
            {i > 0 && n - numbers[i - 1] > 1 && <span className="muted">…</span>}
            <button aria-current={n === current ? 'page' : undefined} onClick={() => onChange(n)}>
              {n}
            </button>
          </span>
        ))}
        <button disabled={current >= last} onClick={() => onChange(current + 1)}>
          Berikutnya
        </button>
      </div>
    </nav>
  )
}

export function Loading({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  if (!error) {
    return (
      <p className="card empty muted">
        <span className="spinner" aria-hidden="true" /> Memuat…
      </p>
    )
  }

  return (
    <div className="card empty" role="alert">
      <p>{error}</p>
      <button className="button outline" onClick={onRetry}>
        Coba lagi
      </button>
    </div>
  )
}

/** Shown above data that is still on screen when a refresh fails. */
export function StaleError({ error }: { error: string | null }) {
  return error ? (
    <p className="alert" role="alert">
      {error}
    </p>
  ) : null
}

type SearchProps = {
  placeholder: string
  initial?: string
  /** For a search that only navigates: empty the box once it has done so. */
  clear?: boolean
  onSearch: (q: string) => void
}

export function Search({ placeholder, initial = '', clear, onSearch }: SearchProps) {
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        onSearch(String(new FormData(e.currentTarget).get('q') ?? '').trim())
        if (clear) e.currentTarget.reset()
      }}
    >
      <SearchIcon size={16} />
      <input type="search" name="q" defaultValue={initial} placeholder={placeholder} aria-label={placeholder} maxLength={100} />
    </form>
  )
}

type SelectProps = {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

export function Select({ label, value, options, onChange }: SelectProps) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

export type Tone = 'primary' | 'green' | 'teal' | 'orange' | 'blue' | 'red'

function Delta({ current, previous }: { current: number; previous: number }) {
  // From zero there is no meaningful percentage.
  if (previous === 0) {
    return <span className="muted">Belum ada pembanding</span>
  }

  const change = ((current - previous) / previous) * 100
  const Arrow = change < 0 ? ArrowDownRight : change > 0 ? ArrowUpRight : ArrowRight

  return (
    <>
      <span className={`delta ${change < 0 ? 'down' : change > 0 ? 'up' : ''}`}>
        <Arrow size={14} />
        {change > 0 ? '+' : ''}
        {change.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%
      </span>
      <span className="muted">dari bulan lalu</span>
    </>
  )
}

type StatCardProps = {
  label: string
  value: string
  icon: LucideIcon
  tone: Tone
  compare?: { current: number; previous: number }
  hint?: ReactNode
  /** Solid primary background, for the one figure that leads the page. */
  filled?: boolean
}

export function StatCard({ label, value, icon: Icon, tone, compare, hint, filled }: StatCardProps) {
  return (
    <div className={`card stat tone-${tone}${filled ? ' filled' : ''}`}>
      <Icon className="stat-watermark" size={64} aria-hidden="true" />
      <div className="stat-body">
        <span className="label">{label}</span>
        <strong>{value}</strong>
        <span className="stat-foot">{compare ? <Delta {...compare} /> : <span className="muted">{hint}</span>}</span>
      </div>
      <span className="icon-box">
        <Icon size={22} />
      </span>
    </div>
  )
}

export function MiniStat({ label, value, icon: Icon, tone, hint }: { label: string; value: string; icon: LucideIcon; tone: Tone; hint?: ReactNode }) {
  return (
    <div className={`card mini tone-${tone}`}>
      <span className="icon-box">
        <Icon size={22} />
      </span>
      <div>
        <span className="label">{label}</span>
        <strong>{value}</strong>
        {hint && <span className="small muted">{hint}</span>}
      </div>
    </div>
  )
}

export function Panel({ title, hint, action, children }: { title: string; hint?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="card panel">
      <div className="card-head">
        <div>
          <h2>{title}</h2>
          {hint && <p className="small muted">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
