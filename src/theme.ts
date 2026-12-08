export type Theme = 'light' | 'dark'

const KEY = 'sewarapi-admin-theme'

export function currentTheme(): Theme {
  const saved = localStorage.getItem(KEY)
  if (saved === 'light' || saved === 'dark') return saved

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme, remember = false) {
  document.documentElement.dataset.theme = theme
  if (remember) localStorage.setItem(KEY, theme)
}
