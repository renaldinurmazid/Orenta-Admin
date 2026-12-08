import { Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api, setToken } from '../api'
import { Logo } from '../components'
import type { User } from '../types'

export function Login({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)

    try {
      const result = await api<{ token: string; user: User }>('/login', { method: 'POST', body: { email, password } })
      setToken(result.token)
      onSignedIn(result.user)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className="auth">
      <div className="auth-card">
        <section className="auth-aside">
          <Logo />
          <div>
            <h2>Kelola platform rental Anda.</h2>
            <p>Tenant, langganan, pesan WhatsApp, dan aktivitas dalam satu tempat.</p>
          </div>
          <p className="auth-foot">© {new Date().getFullYear()} SewaRapi</p>
        </section>

        <form className="auth-form" onSubmit={submit}>
          <div className="auth-title">
            <h1>Selamat datang kembali!</h1>
            <p className="muted">Masuk untuk melanjutkan ke SewaRapi Admin.</p>
          </div>
          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              placeholder="Masukkan email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Kata sandi
            <span className="password">
              <input
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} onClick={() => setVisible(!visible)}>
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          <button className="button block" disabled={busy}>
            {busy ? 'Memproses…' : 'Masuk'}
          </button>
          <p className="small muted auth-note">Lupa kata sandi? Hubungi pengelola sistem.</p>
        </form>
      </div>
    </main>
  )
}
