import { useState } from 'react'
import { Loading, PageHeader, Pagination, Search, Select, StaleError } from '../components'
import { formatTime } from '../format'
import { roles } from '../labels'
import type { UsersResponse } from '../types'
import { useResource } from '../useResource'

export function Users() {
  const [filters, setFilters] = useState({ q: '', type: '', page: 1 })
  const { data, error, reload } = useResource<UsersResponse>(
    `/users?${new URLSearchParams({ q: filters.q, type: filters.type, page: String(filters.page) })}`,
  )

  return (
    <>
      <PageHeader title="Pengguna" description="Akun merchant yang terdaftar. Akun admin platform disimpan terpisah." />
      <div className="filters">
        <Search placeholder="Nama, nomor, atau email" onSearch={(q) => setFilters({ ...filters, q, page: 1 })} />
        <Select
          label="Jenis akun"
          value={filters.type}
          onChange={(type) => setFilters({ ...filters, type, page: 1 })}
          options={[
            { value: '', label: 'Semua akun' },
            { value: 'without_store', label: 'Belum membuat toko' },
            { value: 'unverified', label: 'Belum verifikasi' },
          ]}
        />
      </div>
      {!data ? (
        <Loading error={error} onRetry={reload} />
      ) : (
        <>
          <StaleError error={error} />
          <div className="card table-wrap">
            {data.users.data.length === 0 ? (
              <p className="empty muted">Tidak ada akun yang cocok.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Kontak</th>
                    <th>Toko</th>
                    <th>Verifikasi</th>
                    <th>Terdaftar</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.data.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                      </td>
                      <td>
                        {u.phone ?? '-'}
                        {u.email && <span className="small muted">{u.email}</span>}
                      </td>
                      <td>
                        {u.stores.length === 0
                          ? '-'
                          : u.stores.map((s) => (
                              <span className="line" key={s.id}>
                                <a href={`#/tenants/${s.id}`}>{s.name}</a> <span className="muted">({roles[s.role] ?? s.role})</span>
                              </span>
                            ))}
                      </td>
                      <td>{u.verified ? 'Sudah' : 'Belum'}</td>
                      <td>{formatTime(u.created_at, 'date')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination page={data.users} onChange={(page) => setFilters({ ...filters, page })} />
        </>
      )}
    </>
  )
}
