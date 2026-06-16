import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { fmtCurrency, fmtDate } from '@/lib/utils'
import type { Policy } from '@/types/database'
import { addMonths, parseISO, isAfter } from 'date-fns'
import { AlertTriangle, ShieldAlert } from 'lucide-react'

export const revalidate = 0

type PolicyWithLead = Policy & { leads: { first_name: string; last_name: string } }

export default async function ChargebacksPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: policies } = await supabase
    .from('policies')
    .select('*, leads!inner(first_name, last_name)')
    .eq('user_id', user.id)
    .in('status', ['Placed', 'Active'])
    .not('effective_date', 'is', null)
    .not('advance_months', 'is', null)
    .order('effective_date', { ascending: true })

  const today = new Date()

  // Keep only policies still inside the advance window
  const atRisk = ((policies ?? []) as PolicyWithLead[]).filter(p => {
    if (!p.effective_date || !p.advance_months) return false
    const safeAfter = addMonths(parseISO(p.effective_date), p.advance_months)
    return isAfter(safeAfter, today)
  })

  // Compute months remaining and chargeback exposure for each
  const enriched = atRisk.map(p => {
    const safeAfter = addMonths(parseISO(p.effective_date!), p.advance_months!)
    const msRemaining = safeAfter.getTime() - today.getTime()
    const monthsRemaining = Math.ceil(msRemaining / (1000 * 60 * 60 * 24 * 30.44))

    // Chargeback exposure = advance paid - earned commission so far
    // Simplified: (advance_pct/100) * expected_commission * (months_remaining / advance_months)
    const advancePaid = p.expected_commission && p.advance_pct
      ? (p.advance_pct / 100) * p.expected_commission
      : null
    const exposure = advancePaid && p.advance_months
      ? advancePaid * (monthsRemaining / p.advance_months)
      : null

    return { ...p, monthsRemaining, exposure, safeAfter }
  })

  // Sort by exposure desc (highest risk first)
  enriched.sort((a, b) => (b.exposure ?? 0) - (a.exposure ?? 0))

  const totalExposure = enriched.reduce((sum, p) => sum + (p.exposure ?? 0), 0)

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold">Chargeback Watchlist</h1>
          <p className="text-sm text-gray-500 mt-0.5">Placed/Active policies inside advance window</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Total Exposure</p>
          <p className="text-xl font-bold text-red-600">{fmtCurrency(totalExposure)}</p>
        </div>
      </div>

      {enriched.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <ShieldAlert size={40} className="mx-auto mb-3 opacity-40" />
          <p className="font-medium">No chargeback risk</p>
          <p className="text-sm mt-1">All placed policies are past their advance window.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {enriched.map(p => {
            const urgency = p.monthsRemaining <= 2 ? 'high' : p.monthsRemaining <= 5 ? 'med' : 'low'
            return (
              <Link key={p.id} href={`/leads/${p.lead_id}`}>
                <div className={`bg-white rounded-2xl border-2 p-4 active:scale-[0.99] transition-transform ${
                  urgency === 'high' ? 'border-red-300' :
                  urgency === 'med'  ? 'border-orange-200' : 'border-gray-100'
                }`}>
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="font-bold">{p.leads.first_name} {p.leads.last_name}</p>
                      <p className="text-sm text-gray-600 mt-0.5">{p.carrier} · {p.product_type}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${urgency === 'high' ? 'text-red-600' : urgency === 'med' ? 'text-orange-600' : 'text-gray-700'}`}>
                        {fmtCurrency(p.exposure)}
                      </p>
                      <p className="text-xs text-gray-400">exposure</p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-gray-400">Premium</p>
                      <p className="font-semibold">{fmtCurrency(p.premium)}/mo</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Effective</p>
                      <p className="font-semibold">{fmtDate(p.effective_date)}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Safe After</p>
                      <p className={`font-semibold ${urgency === 'high' ? 'text-red-600' : ''}`}>
                        {fmtDate(p.safeAfter.toISOString())}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-1.5">
                    {urgency !== 'low' && <AlertTriangle size={13} className={urgency === 'high' ? 'text-red-500' : 'text-orange-400'} />}
                    <p className={`text-xs font-medium ${
                      urgency === 'high' ? 'text-red-600' :
                      urgency === 'med'  ? 'text-orange-600' : 'text-gray-500'
                    }`}>
                      {p.monthsRemaining} month{p.monthsRemaining !== 1 ? 's' : ''} remaining in advance window
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
