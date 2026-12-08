const BASE = `${(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')}/api/admin`
const TOKEN_KEY = 'sewarapi-admin-token'

// sessionStorage: the token is gone when the tab is closed.
export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
export const setToken = (token: string) => sessionStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY)

/** Fired when the server no longer accepts the token. */
export const SIGNED_OUT = 'sewarapi-admin-signed-out'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = getToken()
  const response = await fetch(BASE + path, {
    method: options.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  }).catch(() => {
    throw new ApiError('Server tidak bisa dihubungi.', 0)
  })

  const data = response.status === 204 ? null : await response.json().catch(() => null)

  if (!response.ok) {
    // 401: expired or revoked token. 403: the account is no longer a super admin.
    if (token && (response.status === 401 || response.status === 403)) {
      clearToken()
      window.dispatchEvent(new Event(SIGNED_OUT))
    }

    const message =
      response.status === 429
        ? 'Terlalu banyak percobaan. Coba lagi sebentar.'
        : ((data as { message?: string } | null)?.message ?? `Permintaan gagal (${response.status}).`)

    throw new ApiError(message, response.status)
  }

  return data as T
}
