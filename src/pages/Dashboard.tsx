import {
  AlarmClock,
  BadgeDollarSign,
  CalendarCheck,
  MessageCircleWarning,
  ReceiptText,
  Repeat,
  Store,
  UserRoundCheck,
} from 'lucide-react'
import { useState } from 'react'
import { AreaChart } from '../AreaChart'
import { ColumnChart } from '../ColumnChart'
import { Donut } from '../Donut'
import { Loading, MiniStat, PageHeader, Panel, StaleError, StatCard } from '../components'
import { formatMonth, formatTime, number, rupiah } from '../format'
import { actions } from '../labels'
import type { AuditResponse, DashboardResponse, Month, SubscriptionsResponse } from '../types'
import { useResource } from '../useResource'

export function Dashboard() {
  const [months, setMonths] = useState('6')
  const { data, error, reload } = useResource<DashboardResponse>(`/dashboard?months=${months}`)

  return (
    <>
      <PageHeader title="Dashboard" description="Ringkasan seluruh platform. Bulan dihitung dalam WIB." />
      {!data ? <Loading error={error} onRetry={reload} /> : <Content data={data} error={error} months={months} onMonths={setMonths} />}
    </>
  )
}

type ContentProps = {
  data: DashboardResponse
  error: string | null
  months: string
  onMonths: (months: string) => void
}

function Content({ data, error, months, onMonths }: ContentProps) {
  const { tenants, series, compare } = data
  const conversion = tenants.trials_over ? `${Math.round((tenants.trials_converted / tenants.trials_over) * 100)}%` : '-'

  return (
    <>
      <StaleError error={error} />

      <div className="hero">
        <div className="hero-stats">
          <StatCard
            label="Pendapatan bulan ini"
            value={rupiah(compare.current.revenue)}
            icon={BadgeDollarSign}
            tone="green"
            compare={{ current: compare.current.revenue, previous: compare.previous.revenue }}
          />
          <StatCard
            label="Booking bulan ini"
            value={number(compare.current.bookings)}
            icon={CalendarCheck}
            tone="teal"
            compare={{ current: compare.current.bookings, previous: compare.previous.bookings }}
          />
          <StatCard
            label="Tenant baru bulan ini"
            value={number(compare.current.tenants)}
            icon={Store}
            tone="orange"
            compare={{ current: compare.current.tenants, previous: compare.previous.tenants }}
          />
        </div>
        <Trends series={series} conversion={conversion} months={months} onMonths={onMonths} />
      </div>

      {data.expiring.length > 0 && (
        <div className="banner">
          <AlarmClock size={40} aria-hidden="true" />
          <div>
            <h2>{data.expiring.length} toko segera berakhir</h2>
            <p>
              {data.expiring.slice(0, 3).map((t, i) => (
                <span key={t.id}>
                  {i > 0 && ' · '}
                  <a href={`#/tenants/${t.id}`}>{t.name}</a> ({formatTime(t.ends_at, 'date')})
                </span>
              ))}
              {data.expiring.length > 3 && ` · +${data.expiring.length - 3} lainnya`}
            </p>
          </div>
          <a className="button pill" href={`#/tenants/${data.expiring[0].id}`}>
            Tindak lanjuti
          </a>
        </div>
      )}

      <div className="grid four">
        <StatCard
          label="Pendapatan bulanan"
          value={rupiah(data.mrr)}
          icon={Repeat}
          tone="primary"
          hint="Perkiraan dari langganan aktif"
          filled
        />
        <MiniStat
          label="Belum dibayar"
          value={rupiah(data.unpaid.amount)}
          icon={ReceiptText}
          tone="red"
          hint={<a href="#/subscriptions">{data.unpaid.count} tagihan</a>}
        />
        <MiniStat
          label="Toko berlangganan"
          value={number(tenants.paying)}
          icon={UserRoundCheck}
          tone="blue"
          hint={`dari ${number(tenants.total)} tenant`}
        />
        <MiniStat
          label="Pesan WA gagal"
          value={number(data.failed_messages)}
          icon={MessageCircleWarning}
          tone="orange"
          hint={<a href="#/whatsapp">Periksa pesan</a>}
        />
      </div>

      <div className="grid three">
        <Panel title="Nilai transaksi merchant" hint="Uang sewa di toko, bukan pendapatan platform.">
          <div className="card-figure">
            <strong>{rupiah(series.reduce((sum, m) => sum + m.booking_value, 0))}</strong>
            <span className="small muted">Total {data.months} bulan</span>
          </div>
          <AreaChart data={series.map((m) => ({ month: m.month, value: m.booking_value }))} format={rupiah} />
        </Panel>
        <Panel title="Status tenant">
          <Donut slices={tenants.by_status} unit="Tenant" />
        </Panel>
        <LatestInvoices />
      </div>

      <div className="grid three">
        <Panel title="Toko teraktif" hint={`Booking berhasil dalam ${data.months} bulan.`}>
          <StoreList empty="Belum ada booking." items={data.top.map((t) => ({ ...t, detail: `${t.bookings} booking`, sub: rupiah(t.value) }))} />
        </Panel>
        <Panel title="Berisiko berhenti" hint="Toko aktif tanpa booking selama 30 hari.">
          <StoreList empty="Tidak ada." items={data.idle.map((t) => ({ ...t, detail: t.status_label }))} />
        </Panel>
        <LatestActivity />
      </div>

      <details className="card">
        <summary>Lihat angka bulanan (bulan berjalan belum lengkap)</summary>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Bulan</th>
                <th>Pendapatan langganan</th>
                <th>Tenant baru</th>
                <th>Booking masuk</th>
                <th>Nilai transaksi merchant</th>
              </tr>
            </thead>
            <tbody>
              {series.map((m) => (
                <tr key={m.month}>
                  <td>{formatMonth(m.month)}</td>
                  <td>{rupiah(m.revenue)}</td>
                  <td>{number(m.tenants)}</td>
                  <td>{number(m.bookings)}</td>
                  <td>{rupiah(m.booking_value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  )
}

const metrics = [
  { key: 'revenue', label: 'Pendapatan', format: rupiah },
  { key: 'bookings', label: 'Booking', format: (v: number) => `${number(v)} booking` },
  { key: 'tenants', label: 'Tenant baru', format: (v: number) => `${number(v)} tenant` },
] as const

const periods = [
  { value: '3', label: '3B' },
  { value: '6', label: '6B' },
  { value: '12', label: '1T' },
]

/** One measure at a time: money and counts never share an axis. */
function Trends({ series, conversion, months, onMonths }: { series: Month[]; conversion: string; months: string; onMonths: (m: string) => void }) {
  const [selected, setSelected] = useState<(typeof metrics)[number]['key']>('revenue')
  const metric = metrics.find((m) => m.key === selected)!

  return (
    <section className="card panel trends">
      <div className="card-head">
        <h2>Statistik bulanan</h2>
        <div className="segmented" role="group" aria-label="Periode">
          {periods.map((p) => (
            <button key={p.value} aria-pressed={months === p.value} title={`${p.value} bulan`} onClick={() => onMonths(p.value)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="strip">
        {metrics.map((m) => (
          <button key={m.key} aria-pressed={selected === m.key} onClick={() => setSelected(m.key)}>
            <strong>
              {m.key === 'revenue' ? rupiah(series.reduce((s, x) => s + x.revenue, 0)) : number(series.reduce((s, x) => s + x[m.key], 0))}
            </strong>
            <span className="muted">{m.label}</span>
          </button>
        ))}
        <div>
          <strong className="positive">{conversion}</strong>
          <span className="muted">Konversi uji coba</span>
        </div>
      </div>
      <ColumnChart data={series.map((m) => ({ month: m.month, value: m[metric.key] }))} format={metric.format} />
    </section>
  )
}

function LatestInvoices() {
  const { data, error } = useResource<SubscriptionsResponse>('/subscriptions')
  const invoices = data?.invoices.data.slice(0, 6) ?? []

  return (
    <Panel title="Tagihan langganan" hint="Yang belum dibayar tampil teratas." action={<a href="#/subscriptions">Semua</a>}>
      {invoices.length === 0 ? (
        <p className="empty muted">{error ?? (data ? 'Belum ada tagihan.' : 'Memuat…')}</p>
      ) : (
        <div className="table-wrap">
          <table className="compact">
            <thead>
              <tr>
                <th>Toko</th>
                <th>Jumlah</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.id}>
                  <td>
                    <a href={`#/tenants/${i.store.id}`}>{i.store.name}</a>
                  </td>
                  <td>{rupiah(i.amount)}</td>
                  <td>
                    <span className={`badge ${i.status}`}>{i.status_label}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}

function LatestActivity() {
  const { data, error } = useResource<AuditResponse>('/audit-logs')
  const logs = data?.logs.data.slice(0, 5) ?? []

  return (
    <Panel title="Aktivitas terbaru" action={<a href="#/audit">Semua</a>}>
      {logs.length === 0 ? (
        <p className="empty muted">{error ?? (data ? 'Belum ada aktivitas.' : 'Memuat…')}</p>
      ) : (
        <ul className="rows">
          {logs.map((log) => (
            <li key={log.id}>
              <span>
                {actions[log.action] ?? log.action}
                <span className="small muted">{log.store?.name ?? log.actor}</span>
              </span>
              <span className="small muted">{formatTime(log.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

function StoreList({ items, empty }: { items: { id: number; name: string; detail: string; sub?: string }[]; empty: string }) {
  if (items.length === 0) {
    return <p className="empty muted">{empty}</p>
  }

  return (
    <ul className="rows">
      {items.map((item) => (
        <li key={item.id}>
          <span className="who">
            <span className="avatar">{item.name.slice(0, 1).toUpperCase()}</span>
            <a href={`#/tenants/${item.id}`}>{item.name}</a>
          </span>
          <span className="end">
            {item.detail}
            {item.sub && <span className="small muted">{item.sub}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
