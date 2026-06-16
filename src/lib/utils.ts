import { formatInTimeZone } from 'date-fns-tz'
import { differenceInYears, parseISO } from 'date-fns'

export function calcAge(dob: string | null): number | null {
  if (!dob) return null
  return differenceInYears(new Date(), parseISO(dob))
}

export function localHourInTz(timezone: string): number {
  const str = formatInTimeZone(new Date(), timezone, 'H')
  return parseInt(str, 10)
}

export function isCallableNow(timezone: string): boolean {
  const hour = localHourInTz(timezone)
  return hour >= 8 && hour < 21
}

export function formatLocalTime(timezone: string): string {
  return formatInTimeZone(new Date(), timezone, 'h:mm a zzz')
}

export function formatPhone(phone: string): string {
  const d = phone.replace(/\D/g, '')
  if (d.length === 10) return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`
  return phone
}

export function fmtCurrency(n: number | null | undefined): string {
  if (n == null) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

export function fmtDate(d: string | null | undefined): string {
  if (!d) return '—'
  return formatInTimeZone(parseISO(d), 'UTC', 'MM/dd/yyyy')
}

export function todayDateString(): string {
  return new Date().toISOString().split('T')[0]
}

export const STATUS_COLORS: Record<string, string> = {
  New:         'bg-slate-100 text-slate-700',
  Working:     'bg-blue-100 text-blue-700',
  Contacted:   'bg-yellow-100 text-yellow-700',
  'Appt Set':  'bg-orange-100 text-orange-700',
  Application: 'bg-purple-100 text-purple-700',
  Client:      'bg-green-100 text-green-700',
  Dead:        'bg-red-100 text-red-500',
}

export const DISPOSITION_COLORS: Record<string, string> = {
  'No Answer':     'bg-slate-100 text-slate-600',
  'Voicemail':     'bg-slate-100 text-slate-600',
  'Callback':      'bg-blue-100 text-blue-700',
  'Not Interested':'bg-red-100 text-red-600',
  'Appt Set':      'bg-orange-100 text-orange-700',
  'Sold':          'bg-green-100 text-green-700',
  'Wrong Number':  'bg-gray-100 text-gray-500',
  'DNC Request':   'bg-red-200 text-red-700',
}
