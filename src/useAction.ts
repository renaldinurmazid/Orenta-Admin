import { useState } from 'react'
import { api } from './api'
import type { Notify } from './types'

/** Runs a write request, shows the server's message and refreshes the page data. */
export function useAction(notify: Notify, reload: () => Promise<void>) {
  const [busy, setBusy] = useState(false)

  async function run(path: string, method = 'POST', body?: unknown): Promise<boolean> {
    setBusy(true)

    try {
      const result = await api<{ message: string }>(path, { method, body })
      notify('success', result.message)
      await reload()
      return true
    } catch (e) {
      notify('error', (e as Error).message)
      return false
    } finally {
      setBusy(false)
    }
  }

  return { busy, run }
}
