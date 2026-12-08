import { useState } from 'react'
import { Loading, PageHeader, Pagination, Search, Select, StaleError } from '../components'
import { formatTime, rupiah } from '../format'
import type { Invoice, Notify, SubscriptionsResponse } from '../types'
import { useAction } from '../useAction'
import { useResource } from '../useResource'

export function Subscriptions({ notify }: { notify: Notify }) {
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 })
  const { data, error, reload } = useResource<SubscriptionsResponse>(
    `/subscriptions?${new URLSearchParams({ q: filters.q, status: filters.status, page: String(filters.page) })}`,
  )

  return (
    <>
      <PageHeader
        title="Langganan"
        description={
          data &&
          `Pembayaran dikonfirmasi otomatis oleh Midtrans (${data.midtrans.production ? 'produksi' : 'sandbox'}). Yang belum dibayar tampil paling atas.`
        }
      />
      <div className="filters">
        <Search placeholder="Nomor tagihan, nama atau kode toko" onSearch={(q) => setFilters({ ...filters, q, page: 1 })} />
        <Select
          label="Filter status"
          value={filters.status}
          onChange={(status) => setFilters({ ...filters, status, page: 1 })}
          options={[
            { value: '', label: 'Semua status' },
            { value: 'unpaid', label: 'Belum dibayar' },
            { value: 'paid', label: 'Lunas' },
          ]}
        />
      </div>
      {!data ? (
        <Loading error={error} onRetry={reload} />
      ) : (
        <>
          <StaleError error={error} />
          {!data.midtrans.configured && (
            <p className="alert" role="alert">
              MIDTRANS_SERVER_KEY belum diisi, sehingga merchant tidak bisa membayar.
            </p>
          )}

          {data.attention.length > 0 && (
            <section className="card">
              <div className="card-head stacked">
                <h2>Perlu ditindaklanjuti</h2>
                <p className="muted">Pembayaran ganda perlu dikembalikan lewat dashboard Midtrans. Pengembalian dana tidak mencabut masa aktif secara otomatis.</p>
              </div>
              <ul className="attention">
                {data.attention.map((a) => (
                  <li key={a.order_id}>
                    <span>
                      {a.store} · <code>{a.order_id}</code>
                    </span>
                    <span>
                      {rupiah(a.amount)} · {a.status_label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="card table-wrap">
            {data.invoices.data.length === 0 ? (
              <p className="empty muted">Tidak ada tagihan.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Toko</th>
                    <th>Tagihan</th>
                    <th>Jatuh tempo</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.invoices.data.map((i) => (
                    <Row key={i.id} invoice={i} notify={notify} reload={reload} />
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination page={data.invoices} onChange={(page) => setFilters({ ...filters, page })} />
        </>
      )}
    </>
  )
}

function Row({ invoice, notify, reload }: { invoice: Invoice; notify: Notify; reload: () => Promise<void> }) {
  const { busy, run } = useAction(notify, reload)
  const payment = invoice.payment

  return (
    <tr>
      <td>
        <a href={`#/tenants/${invoice.store.id}`}>
          <strong>{invoice.store.name}</strong>
        </a>
        <code className="small muted">{invoice.store.store_code}</code>
      </td>
      <td>
        {rupiah(invoice.amount)}
        <code className="small muted">{invoice.number}</code>
      </td>
      <td>
        {formatTime(invoice.due_at, 'date')}
        {invoice.period_end && <span className="small muted">Aktif s.d. {formatTime(invoice.period_end, 'date')}</span>}
      </td>
      <td>
        <span className={`badge ${invoice.status}`}>{invoice.status_label}</span>
        {payment && (
          <>
            <span className="small muted">
              {payment.status_label}
              {payment.type && ` · ${payment.type}`}
            </span>
            <code className="small muted">{payment.order_id}</code>
          </>
        )}
      </td>
      <td>
        <div className="actions">
          {payment && (
            <button className="button outline" disabled={busy} onClick={() => run(`/subscriptions/${invoice.id}/refresh`)}>
              Cek status
            </button>
          )}
          {invoice.status === 'unpaid' && (
            <button className="button outline" disabled={busy} onClick={() => run(`/tenants/${invoice.store.id}/remind`)}>
              Kirim pengingat
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}
