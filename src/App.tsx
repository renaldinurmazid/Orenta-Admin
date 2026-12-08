import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { api, clearToken, getToken, SIGNED_OUT } from './api'
import { Loading } from './components'
import { Layout } from './Layout'
import { AuditLogs } from './pages/AuditLogs'
import { Dashboard } from './pages/Dashboard'
import { Login } from './pages/Login'
import { Subscriptions } from './pages/Subscriptions'
import { TenantDetail } from './pages/TenantDetail'
import { Tenants } from './pages/Tenants'
import { Users } from './pages/Users'
import { Whatsapp } from './pages/Whatsapp'
import type { Notify, User } from './types'

// Hash routing: works on any static host without rewrite rules.
const subscribeHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

const sections = ['dashboard', 'tenants', 'subscriptions', 'users', 'whatsapp', 'audit']

type PageProps = { section: string; id?: string; q: string; notify: Notify }

function Page({ section, id, q, notify }: PageProps) {
  switch (section) {
    case 'tenants':
      return id ? <TenantDetail key={id} id={id} notify={notify} /> : <Tenants q={q} notify={notify} />
    case 'subscriptions':
      return <Subscriptions notify={notify} />
    case 'users':
      return <Users />
    case 'whatsapp':
      return <Whatsapp notify={notify} />
    case 'audit':
      return <AuditLogs key={id ?? 'all'} tenant={id} />
    default:
      return <Dashboard />
  }
}

export default function App() {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash)
  // "#/tenants/5?q=x" → section "tenants", id "5", q "x". Ids are numeric; anything else is ignored.
  const [path, query] = hash.split('?')
  const [, requested, rawId] = path.split('/')
  const section = sections.find((name) => name === requested) ?? 'dashboard'
  const id = /^\d+$/.test(rawId ?? '') ? rawId : undefined
  const q = new URLSearchParams(query).get('q') ?? ''
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(() => getToken() !== null)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const notify = useCallback<Notify>((type, message) => setToast({ type, message }), [])

  const restore = useCallback(() => {
    api<{ user: User }>('/me')
      .then((result) => {
        setUser(result.user)
        setChecking(false)
      })
      .catch((e: Error) => {
        // A rejected token is already cleared; anything else can be retried.
        if (getToken()) setError(e.message)
        else setChecking(false)
      })
  }, [])

  useEffect(() => {
    if (getToken()) restore()
  }, [restore])

  useEffect(() => {
    const signedOut = () => {
      setUser(null)
      setChecking(false)
    }
    window.addEventListener(SIGNED_OUT, signedOut)
    return () => window.removeEventListener(SIGNED_OUT, signedOut)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])

  async function logout() {
    // Signing out locally must work even if the server cannot be reached.
    await api('/logout', { method: 'POST' }).catch(() => {})
    clearToken()
    setUser(null)
  }

  if (checking) {
    return (
      <main className="auth">
        <Loading
          error={error}
          onRetry={() => {
            setError(null)
            restore()
          }}
        />
      </main>
    )
  }

  if (!user) {
    return <Login onSignedIn={setUser} />
  }

  return (
    <Layout user={user} section={section} onLogout={logout}>
      <Page section={section} id={id} q={q} notify={notify} />
      {toast && (
        <p className={`toast ${toast.type}`} role="status">
          {toast.message}
        </p>
      )}
    </Layout>
  )
}
