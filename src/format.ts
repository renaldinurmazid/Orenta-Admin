import type { TimeValue } from './types'

export function rupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
}

/** The server already sends `local` in the store's timezone, so no timezone math here. */
export function formatTime(value: TimeValue | null, style: 'datetime' | 'date' = 'datetime'): string {
  if (!value) {
    return '-'
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    ...(style === 'datetime' ? { timeStyle: 'short' as const } : {}),
    timeZone: 'UTC',
  }).format(new Date(`${value.local}Z`))
}

export function compact(value: number): string {
  return new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

export function number(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value)
}

/** "2026-12" → "Des 26". */
export function formatMonth(month: string): string {
  return new Intl.DateTimeFormat('id-ID', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00Z`))
}
