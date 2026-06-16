'use client'
import { useTransition } from 'react'
import { updatePolicyStatus } from '@/app/actions/policies'
import type { Policy, PolicyStatus } from '@/types/database'
import { POLICY_STATUSES } from '@/types/database'
import { fmtCurrency, fmtDate } from '@/lib/utils'

const STATUS_COLORS: Record<string, string> = {
  Applied:             'bg-blue-100 text-blue-700',
  'Exam Scheduled':    'bg-purple-100 text-purple-700',
  'Exam Done':         'bg-purple-100 text-purple-700',
  'APS Ordered':       'bg-yellow-100 text-yellow-700',
  'Approved as Applied':'bg-teal-100 text-teal-700',
  'Approved Rated':    'bg-teal-100 text-teal-700',
  Declined:            'bg-red-100 text-red-700',
  Issued:              'bg-green-100 text-green-700',
  Placed:              'bg-green-200 text-green-800',
  Active:              'bg-green-200 text-green-800',
  Lapsed:              'bg-orange-100 text-orange-700',
  Cancelled:           'bg-red-100 text-red-600',
}

export default function PolicyCard({ policy }: { policy: Policy }) {
  const [isPending, startTransition] = useTransition()

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value as PolicyStatus
    startTransition(() => updatePolicyStatus(policy.id, newStatus, policy.lead_id))
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <p className="font-bold text-gray-900">{policy.carrier}</p>
          <p className="text-sm text-gray-500">{policy.product_type}</p>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[policy.status] ?? 'bg-gray-100 text-gray-600'}`}>
          {policy.status}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-sm">
        <Stat label="Face"    value={fmtCurrency(policy.face_amount)} />
        <Stat label="Premium" value={policy.premium ? `${fmtCurrency(policy.premium)}/mo` : '—'} />
        <Stat label="Est. Comm" value={fmtCurrency(policy.expected_commission)} />
      </div>

      {policy.app_date && (
        <p className="text-xs text-gray-400">App: {fmtDate(policy.app_date)}{policy.effective_date ? ` · Effective: ${fmtDate(policy.effective_date)}` : ''}</p>
      )}

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Update Status</label>
        <select
          defaultValue={policy.status}
          onChange={handleStatusChange}
          disabled={isPending}
          className="input text-sm"
        >
          {POLICY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-semibold text-gray-900">{value}</p>
    </div>
  )
}
