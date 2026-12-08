import { useState } from 'react'
import { Loading, PageHeader, Pagination, Search, Select, StaleError } from '../components'
import { formatTime } from '../format'
import type { Notify, Tenant, TenantsResponse } from '../types'
import { useAction } from '../useAction'
import { useResource } from '../useResource'

export function Tenants({ notify, q }: { notify: Notify; q: string }) {
  // The search term lives in the address, so the top bar search lands here too.
  const [filters, setFilters] = useState({ q, status: '', page: 1 })
  const page = filters.q === q ? filters.page : 1
  const { data, error, reload } = useResource<TenantsResponse>(
    `/tenants?${new URLSearchParams({ q, status: filters.status, page: String(page) })}`,
  )

  return (
    <>
      <PageHeader
        title="Tenant"
        description="Kelola status dan kode toko. Jika kode toko diubah, tautan portal lama otomatis dialihkan ke kode baru."
      />
      <div className="filters">
        <Search
          key={q}
          initial={q}
          placeholder="Nama toko, kode, atau pemilik"
          onSearch={(term) => {
            window.location.hash = term ? `#/tenants?${new URLSearchParams({ q: term })}` : '#/tenants'
          }}
        />
        {data && (
          <Select
            label="Filter status"
            value={filters.status}
            onChange={(status) => setFilters({ q, status, page: 1 })}
            options={[{ value: '', label: 'Semua status' }, ...data.statuses]}
          />
        )}
      </div>
      {!data ? (
        <Loading error={error} onRetry={reload} />
      ) : (
        <>
          <StaleError error={error} />
          <div className="card table-wrap">
            {data.tenants.data.length === 0 ? (
              <p className="empty muted">Tidak ada tenant yang cocok.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Bisnis</th>
                    <th>Kode toko</th>
                    <th>Owner</th>
                    <th>Unit / booking</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.tenants.data.map((t) => (
                    <Row key={t.id} tenant={t} statuses={data.statuses} notify={notify} reload={reload} />
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination page={data.tenants} onChange={(next) => setFilters({ ...filters, q, page: next })} />
        </>
      )}
    </>
  )
}

type RowProps = {
  tenant: Tenant
  statuses: TenantsResponse['statuses']
  notify: Notify
  reload: () => Promise<void>
}

function Row({ tenant, statuses, notify, reload }: RowProps) {
  // null = untouched, so the row follows the server's values.
  const [draft, setDraft] = useState<{ status: string; store_code: string } | null>(null)
  const { busy, run } = useAction(notify, reload)
  const values = draft ?? { status: tenant.status, store_code: tenant.store_code }
  const dirty = values.status !== tenant.status || values.store_code !== tenant.store_code

  async function save() {
    if (await run(`/tenants/${tenant.id}`, 'PATCH', values)) setDraft(null)
  }

  return (
    <tr>
      <td>
        <a href={`#/tenants/${tenant.id}`}>
          <strong>{tenant.name}</strong>
        </a>
      </td>
      <td>
        <input
          className="code"
          value={values.store_code}
          onChange={(e) => setDraft({ ...values, store_code: e.target.value.toLowerCase() })}
          aria-label={`Kode toko ${tenant.name}`}
        />
        <a className="small" href={tenant.portal_url} target="_blank" rel="noreferrer">
          Buka portal ↗
        </a>
      </td>
      <td>
        {tenant.owner ? (
          <>
            {tenant.owner.name}
            <span className="small muted">{tenant.owner.phone ?? tenant.owner.email}</span>
          </>
        ) : (
          '-'
        )}
      </td>
      <td>
        {tenant.vehicles} / {tenant.bookings}
      </td>
      <td>
        <div className="actions">
          <select value={values.status} onChange={(e) => setDraft({ ...values, status: e.target.value })} aria-label={`Status ${tenant.name}`}>
            {statuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          {dirty && (
            <button className="button" disabled={busy} onClick={save}>
              Simpan
            </button>
          )}
        </div>
        {tenant.ends_at && <span className="small muted">Aktif sampai {formatTime(tenant.ends_at, 'date')}</span>}
        {tenant.billing && <span className="small danger">Menunggu pembayaran langganan</span>}
        {tenant.can_remind && (
          <button className="button outline" disabled={busy} onClick={() => run(`/tenants/${tenant.id}/remind`)}>
            Kirim pengingat
          </button>
        )}
        {tenant.last_reminder && (
          <span className="small muted" title={tenant.last_reminder.error ?? undefined}>
            Pengingat terakhir {formatTime(tenant.last_reminder.at)} · {tenant.last_reminder.status}
          </span>
        )}
      </td>
    </tr>
  )
}
