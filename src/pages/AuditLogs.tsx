import { useState } from 'react'
import { Loading, PageHeader, Pagination, Select, StaleError } from '../components'
import { formatTime } from '../format'
import { actions, categories } from '../labels'
import type { AuditResponse } from '../types'
import { useResource } from '../useResource'

export function AuditLogs({ tenant }: { tenant?: string }) {
  const [filters, setFilters] = useState({ category: '', page: 1 })
  const { data, error, reload } = useResource<AuditResponse>(
    `/audit-logs?${new URLSearchParams({ category: filters.category, tenant: tenant ?? '', page: String(filters.page) })}`,
  )

  return (
    <>
      <PageHeader
        title="Log aktivitas"
        description={
          <>
            Jejak perubahan di platform (waktu WIB).
            {tenant && (
              <>
                {' '}
                Hanya satu toko. <a href="#/audit">Tampilkan semua</a>
              </>
            )}
          </>
        }
      />
      {!data ? (
        <Loading error={error} onRetry={reload} />
      ) : (
        <>
          <StaleError error={error} />
          <div className="filters">
            <Select
              label="Kategori"
              value={filters.category}
              onChange={(category) => setFilters({ category, page: 1 })}
              options={[{ value: '', label: 'Semua kategori' }, ...data.categories.map((c) => ({ value: c, label: categories[c] ?? c }))]}
            />
          </div>
          <div className="card table-wrap">
            {data.logs.data.length === 0 ? (
              <p className="empty muted">Tidak ada aktivitas.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Aktivitas</th>
                    <th>Pelaku</th>
                    <th>Toko</th>
                    <th>Rincian</th>
                  </tr>
                </thead>
                <tbody>
                  {data.logs.data.map((log) => (
                    <tr key={log.id}>
                      <td>{formatTime(log.at)}</td>
                      <td>{actions[log.action] ?? log.action}</td>
                      <td>
                        {log.actor}
                        {log.ip && <span className="small muted">{log.ip}</span>}
                      </td>
                      <td>{log.store ? <a href={`#/tenants/${log.store.id}`}>{log.store.name}</a> : '-'}</td>
                      <td>
                        {log.changes && (
                          <details>
                            <summary>Lihat</summary>
                            <pre>{JSON.stringify(log.changes, null, 2)}</pre>
                          </details>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination page={data.logs} onChange={(page) => setFilters({ ...filters, page })} />
        </>
      )}
    </>
  )
}
