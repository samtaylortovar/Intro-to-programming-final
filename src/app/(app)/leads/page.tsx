import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import LeadStatusBadge from '@/components/LeadStatusBadge'
import { calcAge, formatPhone } from '@/lib/utils'
import type { LeadStatus } from '@/types/database'
import { LEAD_STATUSES, US_STATES } from '@/types/database'
import { Phone, Plus, Search } from 'lucide-react'

export const revalidate = 0

interface Props {
  searchParams: { q?: string; status?: string; state?: string; dnc?: string }
}

export default async function LeadsPage({ searchParams }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { q, status, state, dnc } = searchParams

  let query = supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  if (state)  query = query.eq('state', state)
  if (dnc === 'true') query = query.eq('dnc', true)
  else if (dnc !== 'include') query = query.eq('dnc', false)

  const { data: leads } = await query

  const filtered = q
    ? (leads ?? []).filter(l =>
        `${l.first_name} ${l.last_name} ${l.phone_primary} ${l.city ?? ''} ${l.state ?? ''}`.toLowerCase().includes(q.toLowerCase())
      )
    : (leads ?? [])

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Leads</h1>
        <Link href="/leads/new" className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold">
          <Plus size={16} />
          Add Lead
        </Link>
      </div>

      {/* Filters */}
      <form method="GET" className="space-y-2 mb-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search name, phone, city…"
            className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select name="status" defaultValue={status ?? ''} onChange={() => {}} className="input flex-1 min-w-[130px]">
            <option value="">All Statuses</option>
            {LEAD_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select name="state" defaultValue={state ?? ''} className="input flex-1 min-w-[100px]">
            <option value="">All States</option>
            {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="submit" className="bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-medium">Filter</button>
        </div>
      </form>

      <p className="text-xs text-gray-500 mb-3">{filtered.length} lead{filtered.length !== 1 ? 's' : ''} · DNC excluded by default</p>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="font-medium">No leads found</p>
          <Link href="/leads/new" className="mt-3 inline-block text-blue-600 text-sm font-medium">Add your first lead →</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(lead => (
            <Link key={lead.id} href={`/leads/${lead.id}`}>
              <div className="bg-white rounded-2xl border border-gray-100 p-4 active:scale-[0.99] transition-transform hover:border-gray-200">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold">{lead.first_name} {lead.last_name}</span>
                      {lead.dnc && <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-semibold">DNC</span>}
                      <LeadStatusBadge status={lead.status as LeadStatus} />
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-600 mt-1">
                      <Phone size={13} />
                      {formatPhone(lead.phone_primary)}
                      {lead.state && <span className="text-gray-400">· {lead.state}</span>}
                      {lead.dob && <span className="text-gray-400">· {calcAge(lead.dob)}y</span>}
                    </div>
                  </div>
                  <div className="text-right text-xs text-gray-400 shrink-0">
                    {lead.lead_source && <p>{lead.lead_source}</p>}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
