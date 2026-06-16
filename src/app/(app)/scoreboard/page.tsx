import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { fmtCurrency } from '@/lib/utils'
import type { Call, Lead, Policy } from '@/types/database'
import { formatInTimeZone } from 'date-fns-tz'
import { subDays, parseISO, isAfter } from 'date-fns'
import { TrendingUp } from 'lucide-react'

export const revalidate = 0

interface Props { searchParams: { days?: string } }

export default async function ScoreboardPage({ searchParams }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const days = parseInt(searchParams.days ?? '30', 10)
  const since = subDays(new Date(), days).toISOString()

  const [{ data: calls }, { data: leads }, { data: policies }] = await Promise.all([
    supabase.from('calls').select('*').eq('user_id', user.id).gte('called_at', since),
    supabase.from('leads').select('id, lead_source, lead_cost, created_at').eq('user_id', user.id).gte('created_at', since),
    supabase.from('policies').select('*').eq('user_id', user.id).gte('created_at', since),
  ])

  const callList  = (calls ?? []) as Call[]
  const leadList  = (leads ?? []) as Pick<Lead, 'id' | 'lead_source' | 'lead_cost' | 'created_at'>[]
  const policyList = (policies ?? []) as Policy[]

  // --- Core metrics ---
  const totalDials = callList.length
  const contacts = callList.filter(c => !['No Answer', 'Voicemail', 'Wrong Number'].includes(c.disposition)).length
  const apptSet  = callList.filter(c => c.disposition === 'Appt Set').length
  const sold     = callList.filter(c => c.disposition === 'Sold').length
  const contactRate = totalDials ? ((contacts / totalDials) * 100).toFixed(1) : '0'
  const setRate     = contacts   ? ((apptSet / contacts) * 100).toFixed(1)   : '0'
  const closeRate   = apptSet    ? ((sold / apptSet) * 100).toFixed(1)       : '0'

  // Dials per day (only days that had at least 1 call)
  const daySet = new Set(callList.map(c => c.called_at.split('T')[0]))
  const dialDays = daySet.size || 1
  const dialsPerDay = (totalDials / dialDays).toFixed(1)

  // --- Revenue metrics ---
  const totalPremium  = policyList.reduce((s, p) => s + (p.premium ?? 0), 0)
  const totalExpComm  = policyList.reduce((s, p) => s + (p.expected_commission ?? 0), 0)
  const totalPaidComm = policyList.reduce((s, p) => s + (p.commission_paid ?? 0), 0)

  // --- Cost per acquisition ---
  const totalLeadCost = leadList.reduce((s, l) => s + ((l.lead_cost as number) ?? 0), 0)
  const cpa = sold > 0 ? totalLeadCost / sold : null

  // --- By lead source ---
  const sourceMap: Record<string, { leads: number; dials: number; sold: number; cost: number }> = {}
  for (const l of leadList) {
    const src = l.lead_source ?? 'Unknown'
    if (!sourceMap[src]) sourceMap[src] = { leads: 0, dials: 0, sold: 0, cost: 0 }
    sourceMap[src].leads++
    sourceMap[src].cost += (l.lead_cost as number) ?? 0
  }
  // Map calls to lead sources (requires joining — approximate by disposition)
  for (const c of callList) {
    const lead = leadList.find(l => l.id === c.lead_id)
    const src = lead?.lead_source ?? 'Unknown'
    if (!sourceMap[src]) sourceMap[src] = { leads: 0, dials: 0, sold: 0, cost: 0 }
    sourceMap[src].dials++
    if (c.disposition === 'Sold') sourceMap[src].sold++
  }

  const sources = Object.entries(sourceMap).sort((a, b) => b[1].dials - a[1].dials)

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold">Scoreboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Activity &amp; conversion metrics</p>
        </div>
        <DayPicker days={days} />
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <KPI label="Total Dials"    value={totalDials.toString()}    sub={`${dialsPerDay}/day`} />
        <KPI label="Contact Rate"   value={`${contactRate}%`}        sub={`${contacts} contacts`} />
        <KPI label="Set Rate"       value={`${setRate}%`}            sub={`${apptSet} appts`} />
        <KPI label="Close Rate"     value={`${closeRate}%`}          sub={`${sold} sold`} />
      </div>

      {/* Revenue */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
        <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-1.5"><TrendingUp size={15} /> Revenue</h2>
        <div className="grid grid-cols-3 gap-3">
          <RevStat label="Monthly Premium" value={fmtCurrency(totalPremium)} />
          <RevStat label="Expected Comm"   value={fmtCurrency(totalExpComm)} />
          <RevStat label="Commission Paid" value={fmtCurrency(totalPaidComm)} />
        </div>
        {cpa != null && (
          <p className="text-sm text-gray-600 mt-3 pt-3 border-t border-gray-100">
            Cost per acquisition: <span className="font-bold text-gray-900">{fmtCurrency(cpa)}</span>
            <span className="text-xs text-gray-400 ml-1">(lead cost ÷ sales)</span>
          </p>
        )}
      </div>

      {/* By Source */}
      {sources.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h2 className="text-sm font-bold text-gray-700 mb-3">By Lead Source</h2>
          <div className="space-y-2">
            {sources.map(([src, stats]) => {
              const srcCpa = stats.sold > 0 ? stats.cost / stats.sold : null
              return (
                <div key={src} className="flex items-center justify-between gap-2 py-2 border-b border-gray-50 last:border-0">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-800 truncate">{src}</p>
                    <p className="text-xs text-gray-400">{stats.leads} leads · {stats.dials} dials · {stats.sold} sold</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-800">{fmtCurrency(srcCpa)}</p>
                    <p className="text-xs text-gray-400">CPA</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function KPI({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4">
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
    </div>
  )
}

function RevStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-lg font-bold text-gray-900 mt-0.5">{value}</p>
    </div>
  )
}

function DayPicker({ days }: { days: number }) {
  const opts = [7, 30, 90]
  return (
    <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
      {opts.map(d => (
        <a
          key={d}
          href={`/scoreboard?days=${d}`}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${days === d ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
        >
          {d}d
        </a>
      ))}
    </div>
  )
}
