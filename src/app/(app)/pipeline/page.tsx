import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import LeadStatusBadge from '@/components/LeadStatusBadge'
import { formatPhone, fmtCurrency, fmtDate } from '@/lib/utils'
import type { Lead, Policy, LeadStatus, PolicyStatus } from '@/types/database'
import { LEAD_STATUSES, POLICY_STATUSES } from '@/types/database'

export const revalidate = 0

interface Props { searchParams: { view?: string } }

export default async function PipelinePage({ searchParams }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const view = searchParams.view === 'apps' ? 'apps' : 'leads'

  if (view === 'apps') {
    return <AppsPipeline userId={user.id} />
  }
  return <LeadsPipeline userId={user.id} />
}

async function LeadsPipeline({ userId }: { userId: string }) {
  const supabase = createClient()
  const { data: leads } = await supabase
    .from('leads')
    .select('*')
    .eq('user_id', userId)
    .eq('dnc', false)
    .order('created_at', { ascending: false })

  const grouped: Record<LeadStatus, Lead[]> = {} as Record<LeadStatus, Lead[]>
  for (const s of LEAD_STATUSES) grouped[s] = []
  for (const l of (leads ?? [])) grouped[l.status as LeadStatus]?.push(l)

  const workingStatuses: LeadStatus[] = ['New', 'Working', 'Contacted', 'Appt Set', 'Application', 'Client', 'Dead']

  return (
    <div className="max-w-4xl mx-auto px-4 py-5">
      <ViewToggle active="leads" />
      <div className="space-y-4">
        {workingStatuses.map(status => {
          const bucket = grouped[status]
          if (!bucket.length && status === 'Dead') return null
          return (
            <div key={status}>
              <div className="flex items-center gap-2 mb-2">
                <LeadStatusBadge status={status} />
                <span className="text-xs text-gray-400 font-medium">{bucket.length}</span>
              </div>
              {!bucket.length ? (
                <p className="text-xs text-gray-300 pl-2">—</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {bucket.map(lead => (
                    <Link key={lead.id} href={`/leads/${lead.id}`}>
                      <div className="bg-white rounded-xl border border-gray-100 p-3 active:scale-[0.99] transition-transform hover:border-gray-200">
                        <p className="font-semibold text-sm">{lead.first_name} {lead.last_name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{formatPhone(lead.phone_primary)}{lead.state ? ` · ${lead.state}` : ''}</p>
                        {lead.lead_source && <p className="text-xs text-gray-400 mt-0.5">{lead.lead_source}</p>}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

async function AppsPipeline({ userId }: { userId: string }) {
  const supabase = createClient()
  const { data: policies } = await supabase
    .from('policies')
    .select('*, leads!inner(first_name, last_name)')
    .eq('user_id', userId)
    .order('app_date', { ascending: false })

  type PolicyWithLead = Policy & { leads: { first_name: string; last_name: string } }
  const grouped: Record<PolicyStatus, PolicyWithLead[]> = {} as Record<PolicyStatus, PolicyWithLead[]>
  for (const s of POLICY_STATUSES) grouped[s] = []
  for (const p of (policies ?? []) as PolicyWithLead[]) grouped[p.status]?.push(p)

  const activeStatuses: PolicyStatus[] = [
    'Applied', 'Exam Scheduled', 'Exam Done', 'APS Ordered',
    'Approved as Applied', 'Approved Rated', 'Issued', 'Placed', 'Active',
    'Declined', 'Lapsed', 'Cancelled'
  ]

  const STATUS_BG: Record<string, string> = {
    Applied: 'border-blue-200 bg-blue-50',
    'Exam Scheduled': 'border-purple-200 bg-purple-50',
    'Exam Done': 'border-purple-200 bg-purple-50',
    'APS Ordered': 'border-yellow-200 bg-yellow-50',
    'Approved as Applied': 'border-teal-200 bg-teal-50',
    'Approved Rated': 'border-teal-200 bg-teal-50',
    Issued: 'border-green-200 bg-green-50',
    Placed: 'border-green-300 bg-green-100',
    Active: 'border-green-300 bg-green-100',
    Declined: 'border-red-200 bg-red-50',
    Lapsed: 'border-orange-200 bg-orange-50',
    Cancelled: 'border-red-100 bg-red-50',
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-5">
      <ViewToggle active="apps" />
      <div className="space-y-4">
        {activeStatuses.map(status => {
          const bucket = grouped[status]
          if (!bucket.length) return null
          return (
            <div key={status}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-semibold text-gray-700">{status}</span>
                <span className="text-xs text-gray-400">{bucket.length}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {bucket.map(p => (
                  <Link key={p.id} href={`/leads/${p.lead_id}`}>
                    <div className={`rounded-xl border p-3 ${STATUS_BG[status] ?? 'bg-white border-gray-100'} active:scale-[0.99] transition-transform`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-sm">{p.leads.first_name} {p.leads.last_name}</p>
                          <p className="text-xs text-gray-600 mt-0.5">{p.carrier} · {p.product_type}</p>
                        </div>
                        <p className="text-sm font-bold text-gray-800">{fmtCurrency(p.premium)}<span className="text-xs font-normal text-gray-500">/mo</span></p>
                      </div>
                      {p.app_date && <p className="text-xs text-gray-400 mt-1">App: {fmtDate(p.app_date)}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
        {(policies ?? []).length === 0 && (
          <p className="text-center text-gray-400 py-16">No applications yet. Log a call with &quot;Sold&quot; and add an application from the lead page.</p>
        )}
      </div>
    </div>
  )
}

function ViewToggle({ active }: { active: 'leads' | 'apps' }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h1 className="text-2xl font-bold">Pipeline</h1>
      <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
        <Link
          href="/pipeline"
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${active === 'leads' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
        >
          Leads
        </Link>
        <Link
          href="/pipeline?view=apps"
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${active === 'apps' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
        >
          Apps
        </Link>
      </div>
    </div>
  )
}
