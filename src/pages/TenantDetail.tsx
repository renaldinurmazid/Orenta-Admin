import { CalendarCheck, Car, ExternalLink, Users, Wallet } from 'lucide-react'
import { Loading, PageHeader, Panel, StaleError, StatCard } from '../components'
import { formatTime, number, rupiah } from '../format'
import { actions, roles } from '../labels'
import type { Notify, TenantDetailResponse } from '../types'
import { useAction } from '../useAction'
import { useResource } from '../useResource'

export function TenantDetail({ id, notify }: { id: string; notify: Notify }) {
  const { data, error, reload } = useResource<TenantDetailResponse>(`/tenants/${id}`)
  const { busy, run } = useAction(notify, reload)

  if (!data) {
    return <Loading error={error} onRetry={reload} />
  }

  const { tenant, stats } = data

  return (
    <>
      <PageHeader
        title={tenant.name}
        trail={[{ label: 'Tenant', href: '#/tenants' }]}
        description={
          <>
            <code>{tenant.store_code}</code> · {tenant.status_label}
            {tenant.billing && ' · menunggu pembayaran'}
          </>
        }
        actions={
          <>
            <a className="button outline" href={tenant.portal_url} target="_blank" rel="noreferrer">
              Buka portal <ExternalLink size={15} />
            </a>
            {tenant.can_remind && (
              <button className="button" disabled={busy} onClick={() => run(`/tenants/${tenant.id}/remind`)}>
                Kirim pengingat
              </button>
            )}
          </>
        }
      />
      <StaleError error={error} />

      <div className="grid four">
        <StatCard label="Unit" value={number(stats.vehicles)} icon={Car} tone="blue" hint={`${stats.active_vehicles} aktif`} />
        <StatCard label="Pelanggan" value={number(stats.customers)} icon={Users} tone="orange" hint="Tercatat di toko" />
        <StatCard
          label="Booking"
          value={number(stats.bookings)}
          icon={CalendarCheck}
          tone="teal"
          hint={`Terakhir ${formatTime(stats.last_booking_at, 'date')}`}
        />
        <StatCard
          label="Nilai transaksi"
          value={rupiah(stats.booking_value)}
          icon={Wallet}
          tone="green"
          hint="Tanpa booking batal atau ditolak"
        />
      </div>

      <div className="grid three">
        <Panel title="Profil toko">
          <dl className="facts">
            <Fact label="Terdaftar" value={formatTime(tenant.created_at, 'date')} />
            <Fact label="Uji coba sampai" value={formatTime(tenant.trial_ends_at, 'date')} />
            <Fact label="Langganan sampai" value={formatTime(tenant.subscription_ends_at, 'date')} />
            <Fact label="Telepon" value={tenant.contact_phone ?? '-'} />
            <Fact label="WhatsApp" value={tenant.whatsapp_number ?? '-'} />
            <Fact label="Pengirim WhatsApp" value={tenant.own_whatsapp_token ? 'Nomor toko sendiri' : 'Nomor platform'} />
            <Fact label="Zona waktu" value={tenant.timezone} />
            <Fact label="Alamat" value={tenant.address ?? '-'} />
            {tenant.last_reminder && (
              <Fact label="Pengingat terakhir" value={`${formatTime(tenant.last_reminder.at)} · ${tenant.last_reminder.status}`} />
            )}
          </dl>
        </Panel>
        <Panel title="Anggota">
          <ul className="rows">
            {data.members.map((m) => (
              <li key={m.id}>
                <span>
                  {m.name}
                  <span className="small muted">
                    {m.phone ?? '-'}
                    {!m.verified && ' · belum verifikasi'}
                  </span>
                </span>
                <span className="muted">{roles[m.role] ?? m.role}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Booking per status">
          {stats.by_status.length === 0 ? (
            <p className="empty muted">Belum ada booking.</p>
          ) : (
            <ul className="rows">
              {stats.by_status.map((s) => (
                <li key={s.label}>
                  <span>{s.label}</span>
                  <span>{number(s.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Tagihan langganan" hint="12 tagihan terbaru.">
        {data.invoices.length === 0 ? (
          <p className="empty muted">Belum ada tagihan.</p>
        ) : (
          <ul className="rows">
            {data.invoices.map((i) => (
              <li key={i.id}>
                <span>
                  <code>{i.number}</code>
                  <span className="small muted">Jatuh tempo {formatTime(i.due_at, 'date')}</span>
                </span>
                <span>
                  {rupiah(i.amount)} <span className={`badge ${i.status}`}>{i.status_label}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Aktivitas terbaru">
        {data.activity.length === 0 ? (
          <p className="empty muted">Belum ada aktivitas.</p>
        ) : (
          <>
            <ul className="rows">
              {data.activity.map((a) => (
                <li key={a.id}>
                  <span>{actions[a.action] ?? a.action}</span>
                  <span className="muted">
                    {a.actor} · {formatTime(a.at)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="card-foot">
              <a href={`#/audit/${tenant.id}`}>Lihat semua aktivitas toko ini</a>
            </p>
          </>
        )}
      </Panel>
    </>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="muted">{label}</dt>
      <dd>{value}</dd>
    </>
  )
}
