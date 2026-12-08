import { CheckCheck, CircleAlert, Clock, RefreshCw, Send, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Loading, MiniStat, PageHeader, Pagination, Select, StaleError, type Tone } from '../components'
import { formatTime, number } from '../format'
import { templates } from '../labels'
import type { MessagesResponse, Notify } from '../types'
import { useAction } from '../useAction'
import { useResource } from '../useResource'

const looks: Record<string, { icon: LucideIcon; tone: Tone }> = {
  queued: { icon: Clock, tone: 'orange' },
  sending: { icon: Send, tone: 'blue' },
  sent: { icon: CheckCheck, tone: 'green' },
  failed: { icon: CircleAlert, tone: 'red' },
}

export function Whatsapp({ notify }: { notify: Notify }) {
  const [filters, setFilters] = useState({ status: '', page: 1 })
  const { data, error, reload } = useResource<MessagesResponse>(
    `/whatsapp?${new URLSearchParams({ status: filters.status, page: String(filters.page) })}`,
  )
  const { busy, run } = useAction(notify, reload)

  return (
    <>
      <PageHeader
        title="WhatsApp"
        description="Pantau pengiriman pesan semua toko. Isi pesan tidak ditampilkan dan nomor tujuan disamarkan."
        actions={
          <button className="button outline" onClick={reload}>
            <RefreshCw size={16} /> Muat ulang
          </button>
        }
      />
      {!data ? (
        <Loading error={error} onRetry={reload} />
      ) : (
        <>
          <StaleError error={error} />
          <div className="grid four">
            {data.statuses.map((s) => (
              <MiniStat key={s.value} label={s.label} value={number(s.total)} {...looks[s.value]} />
            ))}
          </div>
          <div className="filters">
            <Select
              label="Status pesan"
              value={filters.status}
              onChange={(status) => setFilters({ status, page: 1 })}
              options={[{ value: '', label: 'Semua status' }, ...data.statuses]}
            />
          </div>
          <div className="card table-wrap">
            {data.messages.data.length === 0 ? (
              <p className="empty muted">Tidak ada pesan.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Dibuat</th>
                    <th>Toko</th>
                    <th>Jenis pesan</th>
                    <th>Tujuan</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.messages.data.map((m) => (
                    <tr key={m.id}>
                      <td>{formatTime(m.created_at)}</td>
                      <td>
                        <a href={`#/tenants/${m.store.id}`}>{m.store.name}</a>
                      </td>
                      <td>{templates[m.template] ?? m.template}</td>
                      <td>
                        <code>{m.recipient}</code>
                      </td>
                      <td>
                        <span className={`badge ${m.status}`}>{m.status_label}</span>
                        <span className="small muted">{m.attempts} percobaan</span>
                        {m.error && <span className="small danger">{m.error}</span>}
                      </td>
                      <td>
                        {m.status === 'failed' && (
                          <button
                            className="button outline"
                            disabled={busy}
                            onClick={() => {
                              // An old message may no longer be relevant to its recipient.
                              if (window.confirm(`Kirim ulang pesan ini ke ${m.recipient}?`)) void run(`/whatsapp/${m.id}/retry`)
                            }}
                          >
                            Kirim ulang
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination page={data.messages} onChange={(page) => setFilters({ ...filters, page })} />
        </>
      )}
    </>
  )
}
