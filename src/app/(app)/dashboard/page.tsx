import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatLocalTime, isCallableNow, formatPhone, todayDateString } from '@/lib/utils'
import LeadStatusBadge from '@/components/LeadStatusBadge'
import type { CallWithLead } from '@/types/database'
import { AlertTriangle, Phone, Clock } from 'lucide-react'
import { formatInTimeZone } from 'date-fns-tz'

export const revalidate = 0

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayDateString()

  // All calls with a next_action_date <= today for non-DNC leads
  const { data: rawCalls } = await supabase
    .from('calls')
    .select('*, leads!inner(first_name, last_name, phone_primary, timezone, status, dnc)')
    .lte('next_action_date', today)
    .eq('leads.dnc', false)
    .order('called_at', { ascending: false })

  const calls = (rawCalls ?? []) as unknown as CallWithLead[]

  // Dedupe: keep the most-recent call per lead (already ordered desc)
  const seen = new Set<string>()
  const dedupedCalls: CallWithLead[] = []
  for (const c of calls) {
    if (!seen.has(c.lead_id)) {
      seen.add(c.lead_id)
      dedupedCalls.push(c)
    }
  }

  // Sort by current local hour in lead's timezone (eastern first — been awake longest)
  dedupedCalls.sort((a, b) => {
    const hourA = parseInt(formatInTimeZone(new Date(), a.leads.timezone, 'H'))
    const hourB = parseInt(formatInTimeZone(new Date(), b.leads.timezone, 'H'))
    return hourA - hourB
  })

  const overdue  = dedupedCalls.filter(c => c.next_action_date! < today)
  const dueToday = dedupedCalls.filter(c => c.next_action_date === today)

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold">Today&apos;s Callbacks</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium">
          {overdue.length > 0 && (
            <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full">
              {overdue.length} overdue
            </span>
          )}
          <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
            {dueToday.length} today
          </span>
        </div>
      </div>

      {dedupedCalls.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Clock size={40} className="mx-auto mb-3 opacity-40" />
          <p className="font-medium">No callbacks due</p>
          <p className="text-sm mt-1">Check your leads list to find who to call.</p>
          <Link href="/leads" className="mt-4 inline-block text-blue-600 text-sm font-medium">View Leads →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {overdue.length > 0 && (
            <>
              <p className="text-xs font-semibold text-red-600 uppercase tracking-wide px-1">Overdue</p>
              {overdue.map(c => <CallbackCard key={c.id} call={c} overdue />)}
            </>
          )}
          {dueToday.length > 0 && (
            <>
              {overdue.length > 0 && (
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-1 pt-2">Due Today</p>
              )}
              {dueToday.map(c => <CallbackCard key={c.id} call={c} />)}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function CallbackCard({ call, overdue }: { call: CallWithLead; overdue?: boolean }) {
  const lead = call.leads
  const callable = isCallableNow(lead.timezone)
  const localTime = formatLocalTime(lead.timezone)

  return (
    <Link href={`/leads/${call.lead_id}`}>
      <div className={`bg-white rounded-2xl border-2 p-4 active:scale-[0.99] transition-transform ${
        overdue ? 'border-red-200' : 'border-gray-100'
      }`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-gray-900">{lead.first_name} {lead.last_name}</span>
              <LeadStatusBadge status={lead.status} />
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-gray-600">
              <Phone size={13} />
              <span>{formatPhone(lead.phone_primary)}</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className={`text-sm font-semibold ${callable ? 'text-green-700' : 'text-orange-600'}`}>
              {localTime}
            </p>
            {!callable && (
              <p className="text-xs text-orange-500 flex items-center gap-1 justify-end mt-0.5">
                <AlertTriangle size={11} />
                Outside hours
              </p>
            )}
          </div>
        </div>
        {call.next_action && (
          <p className="mt-2 text-xs text-blue-700 bg-blue-50 rounded-lg px-2.5 py-1.5 truncate">
            {call.next_action}
          </p>
        )}
      </div>
    </Link>
  )
}
