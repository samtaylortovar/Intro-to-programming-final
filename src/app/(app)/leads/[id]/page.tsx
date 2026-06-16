import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import LeadStatusBadge from '@/components/LeadStatusBadge'
import CallCard from '@/components/CallCard'
import PolicyCard from '@/components/PolicyCard'
import LogCallSheet from '@/components/LogCallSheet'
import AddPolicySheet from '@/components/AddPolicySheet'
import { calcAge, formatPhone, fmtDate, formatLocalTime, isCallableNow } from '@/lib/utils'
import type { Call, Policy } from '@/types/database'
import { ChevronLeft, AlertTriangle, Edit, Phone } from 'lucide-react'

export const revalidate = 0

export default async function LeadDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: lead }, { data: calls }, { data: policies }] = await Promise.all([
    supabase.from('leads').select('*').eq('id', params.id).eq('user_id', user.id).single(),
    supabase.from('calls').select('*').eq('lead_id', params.id).order('called_at', { ascending: false }),
    supabase.from('policies').select('*').eq('lead_id', params.id).order('created_at', { ascending: false }),
  ])

  if (!lead) notFound()

  const age = calcAge(lead.dob)
  const localTime = formatLocalTime(lead.timezone)
  const callable = isCallableNow(lead.timezone)

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 pb-36">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Link href="/leads" className="p-1 -ml-1 text-gray-500 hover:text-gray-800">
            <ChevronLeft size={22} />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold">{lead.first_name} {lead.last_name}</h1>
              {lead.dnc && <span className="text-xs bg-red-200 text-red-700 px-2 py-0.5 rounded-full font-bold">DNC</span>}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <LeadStatusBadge status={lead.status} />
              {age && <span className="text-xs text-gray-500">Age {age}{lead.tobacco ? ' · Tobacco' : ''}</span>}
            </div>
          </div>
        </div>
        <Link href={`/leads/${lead.id}/edit`} className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50">
          <Edit size={18} />
        </Link>
      </div>

      {/* Phone + local time */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-3">
        <a href={`tel:${lead.phone_primary}`} className="flex items-center gap-3">
          <div className="bg-blue-50 rounded-xl p-2.5">
            <Phone size={20} className="text-blue-600" />
          </div>
          <div>
            <p className="font-semibold text-blue-700">{formatPhone(lead.phone_primary)}</p>
            {lead.phone_secondary && <p className="text-sm text-gray-500">{formatPhone(lead.phone_secondary)}</p>}
          </div>
          <div className="ml-auto text-right">
            <p className={`text-sm font-semibold ${callable ? 'text-green-700' : 'text-orange-600'}`}>{localTime}</p>
            {!callable && (
              <p className="text-xs text-orange-500 flex items-center gap-1 justify-end">
                <AlertTriangle size={11} /> Outside 8a–9p
              </p>
            )}
          </div>
        </a>
      </div>

      {/* Details */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {lead.email       && <Detail label="Email"    value={lead.email} />}
        {lead.state       && <Detail label="State"    value={lead.state} />}
        {lead.city        && <Detail label="City"     value={lead.city} />}
        {lead.dob         && <Detail label="DOB"      value={fmtDate(lead.dob)} />}
        {lead.lead_source && <Detail label="Source"   value={lead.lead_source} />}
        {lead.lead_cost != null && <Detail label="Lead Cost" value={`$${lead.lead_cost}`} />}
        {lead.date_received && <Detail label="Received" value={fmtDate(lead.date_received)} />}
      </div>

      {lead.health_notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-3">
          <p className="text-xs font-semibold text-amber-700 mb-1">Health Notes</p>
          <p className="text-sm text-amber-900">{lead.health_notes}</p>
        </div>
      )}

      {lead.notes && (
        <div className="bg-gray-50 rounded-2xl p-4 mb-3">
          <p className="text-xs font-semibold text-gray-500 mb-1">Notes</p>
          <p className="text-sm text-gray-700">{lead.notes}</p>
        </div>
      )}

      {/* Policies */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold text-gray-700">Applications / Policies ({policies?.length ?? 0})</h2>
          <AddPolicySheet leadId={lead.id} />
        </div>
        {!policies?.length ? (
          <p className="text-sm text-gray-400 text-center py-4">No applications yet.</p>
        ) : (
          <div className="space-y-2">
            {(policies as Policy[]).map(p => <PolicyCard key={p.id} policy={p} />)}
          </div>
        )}
      </div>

      {/* Call history */}
      <div className="mb-4">
        <h2 className="text-sm font-bold text-gray-700 mb-2">Call History ({calls?.length ?? 0})</h2>
        {!calls?.length ? (
          <p className="text-sm text-gray-400 text-center py-6">No calls logged yet.</p>
        ) : (
          <div className="space-y-2">
            {(calls as Call[]).map(c => <CallCard key={c.id} call={c} />)}
          </div>
        )}
      </div>

      {/* Sticky action buttons */}
      {!lead.dnc && (
        <div className="fixed bottom-16 sm:bottom-6 inset-x-0 px-4 z-30">
          <div className="max-w-2xl mx-auto">
            <LogCallSheet leadId={lead.id} />
          </div>
        </div>
      )}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className="text-gray-900 font-medium">{value}</p>
    </div>
  )
}
