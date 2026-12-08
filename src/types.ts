export type TimeValue = { iso: string; local: string }

export type Paginated<T> = {
  data: T[]
  current_page: number
  last_page: number
  from: number | null
  to: number | null
  total: number
}

export type User = { id: number; name: string; email: string }

export type Tenant = {
  id: number
  name: string
  store_code: string
  status: string
  billing: boolean
  ends_at: TimeValue | null
  can_remind: boolean
  last_reminder: { at: TimeValue; status: string; error: string | null } | null
  owner: { name: string; email: string | null; phone: string | null } | null
  vehicles: number
  bookings: number
  portal_url: string
}

export type TenantsResponse = {
  tenants: Paginated<Tenant>
  statuses: { value: string; label: string }[]
}

export type Invoice = {
  id: number
  number: string
  amount: number
  status: 'unpaid' | 'paid'
  status_label: string
  due_at: TimeValue | null
  period_end: TimeValue | null
  payment: { order_id: string; status_label: string; type: string | null } | null
  store: { id: number; name: string; store_code: string }
}

export type SubscriptionsResponse = {
  invoices: Paginated<Invoice>
  attention: { order_id: string; amount: number; status_label: string; store: string }[]
  midtrans: { configured: boolean; production: boolean }
}

export type Notify = (type: 'success' | 'error', message: string) => void

export type Month = { month: string; revenue: number; tenants: number; bookings: number; booking_value: number }

type StoreRef = { id: number; name: string }

export type DashboardResponse = {
  months: number
  series: Month[]
  compare: { current: Month; previous: Month }
  tenants: {
    total: number
    by_status: { value: string; label: string; total: number }[]
    paying: number
    trials_over: number
    trials_converted: number
  }
  mrr: number
  unpaid: { count: number; amount: number }
  failed_messages: number
  expiring: (StoreRef & { status_label: string; ends_at: TimeValue })[]
  idle: (StoreRef & { status_label: string })[]
  top: (StoreRef & { bookings: number; value: number })[]
}

export type AuditEntry = {
  id: number
  at: TimeValue | null
  action: string
  actor: string
  store: StoreRef | null
  changes: Record<string, unknown> | null
  ip: string | null
}

export type TenantDetailResponse = {
  tenant: {
    id: number
    name: string
    store_code: string
    status: string
    status_label: string
    billing: boolean
    address: string | null
    contact_phone: string | null
    whatsapp_number: string | null
    own_whatsapp_token: boolean
    timezone: string
    portal_url: string
    created_at: TimeValue | null
    trial_ends_at: TimeValue | null
    subscription_ends_at: TimeValue | null
    can_remind: boolean
    last_reminder: Tenant['last_reminder']
  }
  members: { id: number; name: string; phone: string | null; role: string; verified: boolean }[]
  stats: {
    vehicles: number
    active_vehicles: number
    customers: number
    bookings: number
    booking_value: number
    last_booking_at: TimeValue | null
    by_status: { label: string; total: number }[]
  }
  invoices: Omit<Invoice, 'store'>[]
  activity: AuditEntry[]
}

export type UsersResponse = {
  users: Paginated<{
    id: number
    name: string
    phone: string | null
    email: string | null
    verified: boolean
    stores: (StoreRef & { role: string })[]
    created_at: TimeValue | null
  }>
}

export type Message = {
  id: number
  store: StoreRef
  template: string
  recipient: string
  status: 'queued' | 'sending' | 'sent' | 'failed'
  status_label: string
  attempts: number
  error: string | null
  created_at: TimeValue | null
  sent_at: TimeValue | null
}

export type MessagesResponse = {
  statuses: { value: string; label: string; total: number }[]
  messages: Paginated<Message>
}

export type AuditResponse = { categories: string[]; logs: Paginated<AuditEntry> }
