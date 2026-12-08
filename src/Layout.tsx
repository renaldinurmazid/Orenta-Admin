import {
  ChevronDown,
  CreditCard,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Store,
  Sun,
  Users,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Logo, Search } from './components'
import { applyTheme, currentTheme } from './theme'
import type { User } from './types'

const groups = [
  { title: 'Menu', items: [{ section: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    title: 'Kelola',
    items: [
      { section: 'tenants', label: 'Tenant', icon: Store },
      { section: 'subscriptions', label: 'Langganan', icon: CreditCard },
      { section: 'users', label: 'Pengguna', icon: Users },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { section: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
      { section: 'audit', label: 'Log aktivitas', icon: History },
    ],
  },
]

type Props = {
  user: User
  section: string
  onLogout: () => void
  children: ReactNode
}

export function Layout({ user, section, onLogout, children }: Props) {
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [theme, setTheme] = useState(currentTheme)
  const account = useRef<HTMLDetailsElement>(null)

  // <details> does not close by itself when the click lands elsewhere.
  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (account.current && !account.current.contains(event.target as Node)) account.current.open = false
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])

  function toggleNav() {
    if (window.matchMedia('(max-width: 900px)').matches) setDrawer(!drawer)
    else setCollapsed(!collapsed)
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next, true)
    setTheme(next)
  }

  return (
    <div className={`shell${collapsed ? ' collapsed' : ''}${drawer ? ' drawer-open' : ''}`}>
      <aside className="sidebar">
        <a className="sidebar-brand" href="#/dashboard" onClick={() => setDrawer(false)}>
          <Logo />
        </a>
        <nav aria-label="Menu utama">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="nav-title">{group.title}</p>
              {group.items.map(({ section: target, label, icon: Icon }) => (
                <a
                  key={target}
                  href={`#/${target}`}
                  title={label}
                  aria-current={target === section ? 'page' : undefined}
                  onClick={() => setDrawer(false)}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </a>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <button className="scrim" aria-label="Tutup menu" onClick={() => setDrawer(false)} />

      <div className="main">
        <header className="topbar">
          <button className="icon-button" aria-label="Menu" onClick={toggleNav}>
            <Menu size={22} />
          </button>
          <Search
            placeholder="Cari tenant…"
            clear
            onSearch={(term) => {
              if (term) window.location.hash = `#/tenants?${new URLSearchParams({ q: term })}`
            }}
          />
          <button className="icon-button push" aria-label={theme === 'dark' ? 'Mode terang' : 'Mode gelap'} onClick={toggleTheme}>
            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <details className="account" ref={account}>
            <summary>
              <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span>
              <span className="account-name">
                <strong>{user.name}</strong>
                <span className="small muted">Admin platform</span>
              </span>
              <ChevronDown size={14} />
            </summary>
            <div className="menu">
              <p className="small muted">{user.email}</p>
              <button onClick={onLogout}>
                <LogOut size={16} /> Keluar
              </button>
            </div>
          </details>
        </header>
        <main className="content">{children}</main>
        <footer className="footer muted">© {new Date().getFullYear()} SewaRapi</footer>
      </div>
    </div>
  )
}
